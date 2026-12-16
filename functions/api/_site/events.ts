// D1 contract from owner-accounts.md. This function never provisions storage or changes schema.
interface EventDatabase {
  prepare(sql: string): {
    bind(...values: string[]): {
      run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
    };
  };
}

type Context = { request: Request; env: { DB?: EventDatabase } };
type Props = Record<string, string | number | boolean>;

const MAX_BYTES = 8192;

// Browser events from src/lib/analytics.ts and the measurement kit. Payment
// events are deliberately absent: only the verified server flow may write them.
const browserEvents = new Set([
  'page_view', 'task_start', 'task_complete', 'task_error', 'export',
  'cta_click', 'paywall_shown',
  'copy_code', 'copy_install_command', 'install_command_copy',
  'first_run_install_copy', 'copy_troubleshooting_command', 'github_click',
  'start_cta_click', 'hero_cta_click', 'tutorial_cta_click',
  'openclaw_tutorial_cta_click', 'tutorial_step_click', 'route_step_click',
  'course_click', 'community_click', 'product_referral', 'consulting_click',
  'newsletter_interest_click', 'checklist_item_toggle',
  'first_run_checklist_progress', 'first_run_checklist_complete',
  'first_run_help_click', 'first_run_verified_attempt_blocked',
  'first_reply_verified_click', 'first_run_verified', 'conversion_goal',
  'day2_guide_click', 'start_setup_completed', 'resource_click',
  'resource_search_focus', 'resource_search_query', 'resource_no_results',
  'resource_recovery_click', 'utm_copy_click', 'hero_scroll_indicator_click',
  'botfather_click',
]);

function failure(status: number, error: string) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Bound the actual stream as well as Content-Length (beacons may omit it).
async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const buffer = new Uint8Array(MAX_BYTES);
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (length + value.byteLength > MAX_BYTES) {
      await reader.cancel();
      return undefined;
    }
    buffer.set(value, length);
    length += value.byteLength;
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, length)));
}

// Best-effort, isolate-local throttling only. Never write visitor keys to D1.
const counts = new Map<string, number>();
let currentMinute = -1;
function rateLimited(headers: Headers): boolean {
  const minute = Math.floor(Date.now() / 60000);
  if (minute !== currentMinute) {
    counts.clear();
    currentMinute = minute;
  }
  const qa = headers.get('x-shipsite-qa-visit');
  const key = qa ? `qa:${qa.slice(0, 80)}` : `ip:${headers.get('cf-connecting-ip') || 'unknown'}`;
  const count = counts.get(key) || 0;
  if (count >= 120 || (!count && counts.size >= 4096)) return true;
  counts.set(key, count + 1);
  return false;
}

function eventProps(name: string, input: Record<string, unknown>, headers: Headers): Props {
  // Aggregate mode: whitelist only measurement codes, never search text,
  // commands, URLs, session/attempt IDs or checkout references.
  const props: Props = {};
  const code = /^[a-z0-9][a-z0-9_.-]{0,39}$/;
  for (const key of ['goal_type', 'event_category', 'conversion_contract_version', 'reason', 'where', 'offer_id', 'plan_id']) {
    const value = input[key];
    if (typeof value === 'string' && code.test(value)) props[key] = value;
  }
  if (input.retry === true) props.retry = true;
  if (typeof input.moment === 'string' && ['wait', 'limit', 'result', 'export', 'return', 'page'].includes(input.moment)) {
    props.moment = input.moment;
  }
  if (typeof input.variant === 'string' && input.variant.length <= 120 &&
      input.variant.split(',').every(tag => /^[a-z0-9_.-]{1,40}:[a-z0-9_.-]{1,40}$/.test(tag))) {
    props.variant = input.variant;
  }
  if (name === 'page_view' && input.entrance === true) {
    props.entrance = true;
    if (typeof input.referrer === 'string' && input.referrer.length <= 128 &&
        /^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(input.referrer)) {
      props.referrer = input.referrer.toLowerCase();
    }
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
      const value = input[key];
      if (typeof value === 'string' && /^[a-z0-9][a-z0-9_.-]{0,63}$/i.test(value)) props[key] = value;
    }
    if (typeof input.utm_content === 'string' && /^[a-z][a-z0-9_-]{0,39}$/i.test(input.utm_content)) {
      props.utm_content = input.utm_content;
    }
  }
  if (headers.get('x-shipsite-probe') === '1' || headers.has('x-shipsite-qa-visit') ||
      input.probe === 1 || input.probe === true || input.probe === '1') {
    props.probe = 1;
  }
  return props;
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return failure(403, 'invalid_origin');
  const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (type && type !== 'application/json' && type !== 'text/plain') return failure(415, 'unsupported_media_type');
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return failure(413, 'body_too_large');
  if (rateLimited(request.headers)) return failure(429, 'rate_limited');

  let body: unknown;
  try {
    body = await readBody(request);
  } catch {
    return failure(400, 'invalid_json');
  }
  if (body === undefined) return failure(413, 'body_too_large');
  if (!isObject(body)) return failure(400, 'invalid_event');
  const { name, path, props: input = {}, sid = '' } = body;
  if (typeof name !== 'string' || !browserEvents.has(name)) return failure(400, 'invalid_event_name');
  if (typeof path !== 'string' || path.length > 200 || !/^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]*$/i.test(path)) {
    return failure(400, 'invalid_path');
  }
  if (typeof sid !== 'string' || (sid !== '' && !/^[a-f0-9]{16}$/.test(sid))) return failure(400, 'invalid_sid');
  if (!isObject(input) || Object.keys(input).length > 32 || Object.values(input).some(value =>
    typeof value === 'string' ? value.length > 256 : typeof value !== 'boolean' && !Number.isFinite(value)
  )) return failure(400, 'invalid_props');

  const props = eventProps(name, input, request.headers);
  if (name === 'task_error' && !props.reason) return failure(400, 'invalid_reason');
  const db = env?.DB;
  if (!db || typeof db.prepare !== 'function') return failure(503, 'event_backend_unavailable');

  try {
    const id = 'evt_' + Array.from(crypto.getRandomValues(new Uint8Array(8)),
      byte => byte.toString(16).padStart(2, '0')).join('');
    const result = await db.prepare(
      'INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(id, name, path, JSON.stringify(props), new Date().toISOString(), '').run();
    if (!result.success || result.meta?.changes !== 1) return failure(503, 'event_write_failed');
    return Response.json({ ok: true }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return failure(503, 'event_write_failed');
  }
}
