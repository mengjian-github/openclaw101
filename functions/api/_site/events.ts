// D1 contract from owner-accounts.md. This function never provisions storage or changes schema.
// Kept ES5-safe (var, function expressions, loops, string concatenation): the Pages
// build compiles with tsconfig target es5, which esbuild cannot downlevel const/let
// or async/await. Promise chains are used instead of async functions.
interface EventDatabase {
  prepare(sql: string): {
    bind(...values: string[]): {
      run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
    };
  };
}

type Context = { request: Request; env: { DB?: EventDatabase } };
type Props = Record<string, string | number | boolean>;

var MAX_BYTES = 8192;

// Browser events from src/lib/analytics.ts and the measurement kit. Payment
// events are deliberately absent: only the verified server flow may write them.
var browserEvents = [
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
];

function failure(status: number, error: string) {
  return Response.json({ error }, { status: status, headers: { 'Cache-Control': 'no-store' } });
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasBrowserEvent(name: string): boolean {
  for (var i = 0; i < browserEvents.length; i++) {
    if (browserEvents[i] === name) return true;
  }
  return false;
}

// Bound the actual stream as well as Content-Length (beacons may omit it).
// ES5-safe promise chain; esbuild cannot downlevel async functions to es5.
function readBody(request: Request): Promise<unknown> {
  var body = request.body;
  if (!body) return Promise.resolve(null);
  // Narrowed to a concrete reader so the recursive pump below cannot see null.
  var reader: ReadableStreamDefaultReader<Uint8Array> = body.getReader();
  var buffer = new Uint8Array(MAX_BYTES);
  var length = 0;
  var pump = function (): Promise<unknown> {
    return reader.read().then(function (chunk: { done: boolean; value?: Uint8Array }): Promise<unknown> {
      if (chunk.done) {
        try {
          return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, length)));
        } catch (e) {
          return Promise.reject(e);
        }
      }
      var value = chunk.value || new Uint8Array(0);
      if (length + value.byteLength > MAX_BYTES) {
        return reader.cancel().then(function () {
          return undefined;
        });
      }
      buffer.set(value, length);
      length += value.byteLength;
      return pump();
    });
  };
  return pump();
}

// Best-effort, isolate-local throttling only. Never write visitor keys to D1.
var counts = new Map<string, number>();
var currentMinute = -1;
function rateLimited(headers: Headers): boolean {
  var minute = Math.floor(Date.now() / 60000);
  if (minute !== currentMinute) {
    counts.clear();
    currentMinute = minute;
  }
  var qa = headers.get('x-shipsite-qa-visit');
  var ip = headers.get('cf-connecting-ip');
  var key = qa ? 'qa:' + qa.slice(0, 80) : 'ip:' + (ip || 'unknown');
  var count = counts.get(key) || 0;
  if (count >= 120 || (!count && counts.size >= 4096)) return true;
  counts.set(key, count + 1);
  return false;
}

var MOMENTS = ['wait', 'limit', 'result', 'export', 'return', 'page'];

function eventProps(name: string, input: Record<string, unknown>, headers: Headers): Props {
  // Aggregate mode: whitelist only measurement codes, never search text,
  // commands, URLs, session/attempt IDs or checkout references.
  var props: Props = {};
  var code = /^[a-z0-9][a-z0-9_.-]{0,39}$/;
  var propKeys = ['goal_type', 'event_category', 'conversion_contract_version', 'reason', 'where', 'offer_id', 'plan_id'];
  for (var i = 0; i < propKeys.length; i++) {
    var value = input[propKeys[i]];
    if (typeof value === 'string' && code.test(value)) props[propKeys[i]] = value;
  }
  if (input.retry === true) props.retry = true;
  var moment = input.moment;
  if (typeof moment === 'string' && MOMENTS.indexOf(moment) !== -1) {
    props.moment = moment;
  }
  var variant = input.variant;
  if (typeof variant === 'string' && variant.length <= 120) {
    var tags = variant.split(',');
    var validTags = true;
    for (var j = 0; j < tags.length; j++) {
      if (!/^[a-z0-9_.-]{1,40}:[a-z0-9_.-]{1,40}$/.test(tags[j])) {
        validTags = false;
        break;
      }
    }
    if (validTags) props.variant = variant;
  }
  if (name === 'page_view' && input.entrance === true) {
    props.entrance = true;
    var referrer = input.referrer;
    if (typeof referrer === 'string' && referrer.length <= 128 &&
        /^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(referrer)) {
      props.referrer = referrer.toLowerCase();
    }
    for (var k = 0; k < 3; k++) {
      var utmKey = ['utm_source', 'utm_medium', 'utm_campaign'][k];
      var utmValue = input[utmKey];
      if (typeof utmValue === 'string' && /^[a-z0-9][a-z0-9_.-]{0,63}$/i.test(utmValue)) props[utmKey] = utmValue;
    }
    var utmContent = input.utm_content;
    if (typeof utmContent === 'string' && /^[a-z][a-z0-9_-]{0,39}$/i.test(utmContent)) {
      props.utm_content = utmContent;
    }
  }
  if (headers.get('x-shipsite-probe') === '1' || headers.has('x-shipsite-qa-visit') ||
      input.probe === 1 || input.probe === true || input.probe === '1') {
    props.probe = 1;
  }
  return props;
}

// ES5-safe handler: promise chains instead of async/await so esbuild can
// compile this Pages Function under tsconfig target es5.
export function onRequestPost(context: Context): Promise<Response> {
  var request = context.request;
  var env = context.env;
  var origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return Promise.resolve(failure(403, 'invalid_origin'));
  var contentType = request.headers.get('content-type');
  var type = contentType ? contentType.split(';')[0].trim().toLowerCase() : '';
  if (type && type !== 'application/json' && type !== 'text/plain') return Promise.resolve(failure(415, 'unsupported_media_type'));
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return Promise.resolve(failure(413, 'body_too_large'));
  if (rateLimited(request.headers)) return Promise.resolve(failure(429, 'rate_limited'));

  return readBody(request).then(function (body: unknown): Response | Promise<Response> {
    if (body === undefined) return failure(413, 'body_too_large');
    if (!isObject(body)) return failure(400, 'invalid_event');
    var record = body as Record<string, unknown>;
    var name = record.name;
    var path = record.path;
    var input = record.props;
    var sid = record.sid;
    if (input === undefined) input = {};
    if (sid === undefined) sid = '';
    if (typeof name !== 'string' || !hasBrowserEvent(name)) return failure(400, 'invalid_event_name');
    if (typeof path !== 'string' || path.length > 200 || !/^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]*$/i.test(path)) {
      return failure(400, 'invalid_path');
    }
    if (typeof sid !== 'string' || (sid !== '' && !/^[a-f0-9]{16}$/.test(sid))) return failure(400, 'invalid_sid');
    if (!isObject(input) || Object.keys(input).length > 32) return failure(400, 'invalid_props');
    var inputValues = Object.values(input);
    for (var m = 0; m < inputValues.length; m++) {
      var val = inputValues[m];
      var ok = typeof val === 'boolean' || (typeof val === 'string' && val.length <= 256) ||
        (typeof val === 'number' && Number.isFinite(val));
      if (!ok) return failure(400, 'invalid_props');
    }

    var props = eventProps(name, input as Record<string, unknown>, request.headers);
    if (name === 'task_error' && !props.reason) return failure(400, 'invalid_reason');
    var db = env ? env.DB : undefined;
    if (!db || typeof db.prepare !== 'function') return failure(503, 'event_backend_unavailable');

    var bytes = crypto.getRandomValues(new Uint8Array(8));
    var hex = '';
    for (var n = 0; n < bytes.length; n++) {
      hex += ('0' + bytes[n].toString(16)).slice(-2);
    }
    var id = 'evt_' + hex;
    return db.prepare(
      'INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(id, name as string, path as string, JSON.stringify(props), new Date().toISOString(), '').run().then(
      function (result: { success: boolean; meta?: { changes?: number } }): Response {
        if (!result.success || (result.meta && result.meta.changes !== 1)) return failure(503, 'event_write_failed');
        return Response.json({ ok: true }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
      },
      function (): Response {
        return failure(503, 'event_write_failed');
      }
    );
  }).catch(function (): Response {
    return failure(400, 'invalid_json');
  });
}
