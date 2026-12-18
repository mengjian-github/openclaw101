import { eligibleSetupLocale, trackEvent } from './analytics';
import type { Locale } from './i18n';

// One lifecycle for the same device-local checklist, including locale switches.
// No visitor, session or attempt identifier is needed.
const storageKey = 'openclaw101:start:measurement:v1';
const tabKey = 'openclaw101:start:last-view:v1';

type SetupState = {
  phase: 'new' | 'started' | 'complete';
  landedAt: number | null;
};

let memory: SetupState = { phase: 'new', landedAt: null };
let memoryOnly = false;
let currentLanding: number | null = null;

function readState(): SetupState {
  if (memoryOnly) return memory;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw === null) return memory;
    const value: unknown = JSON.parse(raw);
    if (value && typeof value === 'object' && 'phase' in value && 'landedAt' in value) {
      const { phase, landedAt } = value;
      if (phase === 'new' || phase === 'started' || phase === 'complete') {
        memory = {
          phase,
          landedAt: typeof landedAt === 'number' && Number.isSafeInteger(landedAt) && landedAt > 0
            ? landedAt : null,
        };
      }
    }
  } catch {
    // A blocked read must not prevent the in-memory lifecycle from working.
    memoryOnly = true;
  }
  return memory;
}

function saveState(state: SetupState) {
  // Claim the transition synchronously, before any event callbacks can run.
  memory = state;
  if (memoryOnly) return;
  try {
    const raw = JSON.stringify(state);
    window.localStorage.setItem(storageKey, raw);
    memoryOnly = window.localStorage.getItem(storageKey) !== raw;
  } catch {
    // Do not subsequently replace a newer in-memory claim with stale storage.
    memoryOnly = true;
  }
}

// Called only by SiteEvents. A browser reload is not another setup entrance.
export function prepareSetupView(locale: Locale, navigation: string | undefined): boolean {
  currentLanding = null;
  if (eligibleSetupLocale() !== locale) return false;

  const state = readState();
  let seenInTab = state.landedAt !== null;
  try {
    seenInTab = window.sessionStorage.getItem(tabKey) === locale;
    window.sessionStorage.setItem(tabKey, locale);
  } catch {
    // Fall back to the saved landing only when navigation timing is unavailable.
  }

  const knownVisit = navigation === 'navigate' || navigation === 'back_forward' || navigation === 'prerender';
  if (navigation === 'reload' || (!knownVisit && seenInTab)) {
    currentLanding = state.landedAt;
    return false;
  }

  const now = Date.now();
  currentLanding = Number.isSafeInteger(now) && now > 0 ? now : null;
  // A resumed setup keeps its original landing, not the return visit's time.
  if (state.phase === 'new') saveState({ phase: 'new', landedAt: currentLanding });
  return true;
}

export function trackSetupTask(locale: Locale, name: 'task_start' | 'task_complete') {
  if (eligibleSetupLocale() !== locale) return;
  const state = readState();
  if (state.phase === 'complete' || (name === 'task_start' && state.phase !== 'new')) return;

  // A previously saved full checklist may be explicitly confirmed without
  // inventing a start during restoration or during the confirmation itself.
  saveState({ ...state, phase: name === 'task_start' ? 'started' : 'complete' });
  const now = Date.now();
  const elapsed = state.landedAt !== null && Number.isSafeInteger(now) && now >= state.landedAt
    ? Math.floor((now - state.landedAt) / 1000) : undefined;
  trackEvent(name, { locale, elapsed_s: elapsed });
}

export function resetSetupTracking(locale: Locale) {
  if (eligibleSetupLocale() !== locale) return;
  // Reset is not a landing. Only reuse a real qualified view, if known.
  saveState({ phase: 'new', landedAt: currentLanding });
}
