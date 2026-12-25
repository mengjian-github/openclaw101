import { SITE_URL } from './seo';
import { siteEventsEndpoint, analyticsTags } from './site-settings';
import type { Locale } from './i18n';

// Static production fallbacks for the vendor tags, used when no settings are
// available (site-settings.ts may lack these keys). Cloudflare's beacon token
// and the Plausible domain ride along on first-party event posts only.
const fallbackCloudflareToken = '43378d159b5a4901bf299291aa05f97f';
const fallbackPlausibleDomain = 'openclaw101.dev';

interface AnalyticsTags {
  cloudflare?: string;
  plausible?: { domain?: string };
}

const resolvedTags = (analyticsTags as unknown as AnalyticsTags) ?? {};
const cloudflareToken = resolvedTags.cloudflare || fallbackCloudflareToken;
const plausibleDomain = resolvedTags.plausible?.domain || fallbackPlausibleDomain;

export type AnalyticsEventName =
  | 'page_view'
  | 'task_start'
  | 'task_complete'
  | 'copy_code'
  | 'copy_install_command'
  | 'install_command_copy'
  | 'first_run_install_copy'
  | 'copy_troubleshooting_command'
  | 'github_click'
  | 'start_cta_click'
  | 'hero_cta_click'
  | 'tutorial_cta_click'
  | 'openclaw_tutorial_cta_click'
  | 'tutorial_step_click'
  | 'route_step_click'
  | 'course_click'
  | 'community_click'
  | 'product_referral'
  | 'consulting_click'
  | 'newsletter_interest_click'
  | 'checklist_item_toggle'
  | 'first_run_checklist_progress'
  | 'first_run_checklist_complete'
  | 'first_run_help_click'
  | 'first_run_verified_attempt_blocked'
  | 'first_reply_verified_click'
  | 'first_run_verified'
  | 'conversion_goal'
  | 'day2_guide_click'
  | 'start_setup_completed'
  | 'resource_click'
  | 'resource_search_focus'
  | 'resource_search_query'
  | 'resource_no_results'
  | 'resource_recovery_click'
  | 'utm_copy_click'
  | 'hero_scroll_indicator_click'
  | 'botfather_click';

interface AnalyticsEventProperties {
  [key: string]: string | number | boolean | undefined;
}

// Confirmed by public/data/openclaw101-lead-proxy.json. Legacy aliases remain
// available to existing platforms but do not create extra first-party counts.
const siteEventNames = new Set<AnalyticsEventName>([
  'page_view',
  'task_start',
  'task_complete',
  'course_click',
  'community_click',
  'product_referral',
  'copy_code',
  'copy_install_command',
  'first_run_verified',
  'conversion_goal',
  'resource_search_query',
  'resource_no_results',
  'resource_recovery_click',
]);

export function setupLocale(path: string): Locale | null {
  return path === '/start' ? 'en' : path === '/zh/start' ? 'zh' : null;
}

// Setup measurement is production-only. Check again at each action so a
// changed privacy preference cannot be bypassed by an earlier eligible view.
export function eligibleSetupLocale(): Locale | null {
  if (typeof window === 'undefined' || window.location.origin !== SITE_URL) return null;
  const locale = setupLocale(window.location.pathname);
  if (!locale || ('prerendering' in document && document.prerendering)) return null;
  const nav = window.navigator as Navigator & { globalPrivacyControl?: boolean };
  const dnt = nav.doNotTrack || (window as Window & { doNotTrack?: string }).doNotTrack;
  if (nav.webdriver || nav.globalPrivacyControl || dnt === '1' || dnt === 'yes' ||
      /bot\b|crawler|spider|headless|lighthouse|playwright|puppeteer/i.test(nav.userAgent)) return null;

  let excluded = false;
  new URLSearchParams(window.location.search).forEach((value, key) => {
    if (/^_*(?:x[-_])?(?:shipsite[-_])?(?:preview|probe|qa(?:[-_]visit)?|automation|sample)(?:[-_].*)?$/i.test(key) ||
        (/^(?:source|utm_source|mode)$/i.test(key) && /^(?:sample|preview|probe|automation)$/i.test(value)) ||
        (/^(?:consent|analytics|analytics_consent)$/i.test(key) && /^(?:denied|false|off|no|0)$/i.test(value))) {
      excluded = true;
    }
  });
  return excluded ? null : locale;
}

function aggregateProperties(name: AnalyticsEventName, props: AnalyticsEventProperties) {
  const safe: AnalyticsEventProperties = {};
  if (props.probe === 1 || props.probe === true || window.navigator.webdriver) {
    safe.probe = 1;
  }

  if (name === 'page_view' || name === 'task_start' || name === 'task_complete') {
    // The ingestion whitelist retains variant codes, not arbitrary locale or
    // duration fields. Only emit the route locale and bounded whole seconds.
    const locale = setupLocale(window.location.pathname);
    if (locale) {
      safe.variant = `locale:${locale}`;
      const elapsed = props.elapsed_s;
      if (name !== 'page_view' && typeof elapsed === 'number' && Number.isSafeInteger(elapsed) && elapsed >= 0) {
        safe.variant += `,elapsed_s:${Math.min(elapsed, 86400)}`;
      }
    }
    if (name !== 'page_view') return safe;
    if (props.entrance === true) {
      safe.entrance = true;
      for (const key of ['referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
        const value = props[key];
        if (typeof value === 'string' && /^[a-z0-9][a-z0-9_.-]{0,79}$/i.test(value)) {
          safe[key] = value;
        }
      }
    }
    return safe;
  }

  // Only authored labels and counts. In particular, omit search text, link
  // URLs, clipboard contents and any visitor or checkout identifiers.
  for (const key of ['locale', 'source', 'context', 'intent', 'goal_type', 'conversion_contract_version']) {
    const value = props[key];
    if (typeof value === 'string' && /^[a-z0-9][a-z0-9_.-]{0,63}$/i.test(value)) {
      safe[key] = value;
    }
  }
  for (const key of ['length', 'result_count']) {
    const value = props[key];
    if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) {
      safe[key] = value;
    }
  }
  return safe;
}

declare global {
  interface Window {
    __shipsiteEvents?: Array<{ name: AnalyticsEventName; path: string; at: string }>;
    plausible?: (eventName: string, options?: { props?: AnalyticsEventProperties }) => void;
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function trackEvent(eventName: AnalyticsEventName, properties: AnalyticsEventProperties = {}) {
  if (typeof window === 'undefined') {
    return;
  }

  const setupTask = eventName === 'task_start' || eventName === 'task_complete';
  if (setupTask && (typeof properties.locale !== 'string' || properties.locale !== eligibleSetupLocale())) return;

  if (siteEventNames.has(eventName)) {
    const path = window.location.pathname;
    const props = aggregateProperties(eventName, properties);
    try {
      (window.__shipsiteEvents ??= []).push({ name: eventName, path, at: new Date().toISOString() });
    } catch {
      // An unavailable diagnostic queue must not prevent delivery.
    }

    try {
      // Aggregate mode: no browser storage, cookies or visit identifier.
      void fetch(siteEventsEndpoint, {
        method: 'POST',
        mode: 'same-origin',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: eventName,
          path,
          props,
          sid: '',
          beacon_token: cloudflareToken,
          data_domain: plausibleDomain,
        }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Measurement must never interrupt navigation or the visitor's action.
    }
  }

  // Standard setup milestones belong only to the first-party aggregate stream.
  if (setupTask || window.location.origin !== SITE_URL) return;

  const props = { ...properties };
  delete props.query;
  if (typeof props.target === 'string') {
    props.target = props.target.split(/[?#]/, 1)[0];
  }

  try {
    // Plausible's native page-view event is spelled "pageview".
    window.plausible?.(eventName === 'page_view' ? 'pageview' : eventName, { props });
  } catch {
    // Plausible not loaded or blocked; fail silently to avoid breaking UX
  }

  try {
    window.gtag?.('event', eventName, eventName === 'page_view' ? props : {
      ...props,
      event_category: props.event_category || 'first_run_funnel',
    });
  } catch {
    // GA4 not loaded or blocked; fail silently
  }

  try {
    if (window.clarity) {
      window.clarity('event', eventName);
      window.clarity('set', 'funnel_step', eventName);
      if (eventName !== 'page_view') {
        window.clarity('set', 'last_first_run_event', eventName);
      }
    }
  } catch {
    // Clarity not loaded or blocked; fail silently
  }
}

export function trackConversionGoal(
  goalType: 'course' | 'community' | 'consulting' | 'product_referral' | 'first_run_verified' | 'tutorial_progress',
  props: AnalyticsEventProperties = {},
) {
  try {
    trackEvent('conversion_goal', {
      ...props,
      event_category: 'business_lead_proxy',
      goal_type: goalType,
      conversion_contract_version: 'openclaw101-lead-proxy-v1',
    });
  } catch {
    // Conversion tracking should never block the funnel
  }
}
