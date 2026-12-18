import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import ts from 'typescript';

// Run the real components, helper and ingestion contract in isolated realms.
// The only fetch in a browser realm is the recording stub below.
const sources = new Map();
for (const [name, path] of Object.entries({
  analytics: 'src/lib/analytics.ts',
  'setup-analytics': 'src/lib/setup-analytics.ts',
  'site-settings': 'src/lib/site-settings.ts',
  SiteEvents: 'src/components/SiteEvents.tsx',
  StartSetupPage: 'src/components/StartSetupPage.tsx',
  ingestion: 'functions/api/_site/events.ts',
})) {
  const source = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    fileName: path,
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  sources.set(name, `(function(exports, require) {${outputText}\n})`);
}

const origin = 'https://setup.invalid';
const epoch = 1700000000000;
const progressKey = 'openclaw101:start:checklist:v1';
const full = { runtimeChosen: true, modelReady: true, botReady: true, installCopied: true, replyChecked: true };
const standardNames = ['page_view', 'task_start', 'task_complete'];

function storage(map, mode) {
  return {
    getItem(key) {
      if (mode === 'blocked') throw new Error('storage blocked');
      return map.get(key) ?? null;
    },
    setItem(key, value) {
      if (mode) throw new Error('storage write blocked');
      map.set(key, value);
    },
    removeItem(key) {
      if (mode) throw new Error('storage write blocked');
      map.delete(key);
    },
  };
}

function browser(locale, options = {}) {
  const path = locale === 'zh' ? '/zh/start' : '/start';
  const local = options.local ?? new Map();
  const session = options.session ?? new Map();
  const navigation = options.navigation === undefined ? 'navigate' : options.navigation;
  let now = options.now ?? epoch;
  const requests = [];
  const external = [];
  const listeners = new Map();
  const events = {
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name, fn) => { if (listeners.get(name) === fn) listeners.delete(name); },
  };
  const document = { ...events, referrer: options.referrer ?? '', prerendering: !!options.prerender };
  const navigator = {
    webdriver: false, userAgent: 'Test Browser', clipboard: { writeText: async () => {} }, ...options.navigator,
  };
  const location = new URL(path + (options.query ?? ''), options.origin ?? origin);
  const window = {
    ...events, location, navigator, document,
    localStorage: storage(local, options.storage), sessionStorage: storage(session, options.storage),
    performance: {
      getEntriesByType: () => navigation ? [{ type: navigation }] : [],
      navigation: options.legacy === undefined ? undefined : { type: options.legacy },
    },
    setTimeout: () => 0,
    plausible: name => external.push(name), gtag: () => {}, clarity: () => {},
  };
  const fetch = async (url, init) => {
    requests.push({ url, init, body: JSON.parse(init.body) });
    return { ok: true };
  };
  window.fetch = fetch;
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  const realm = createContext({ window, document, navigator, fetch, URL, URLSearchParams, Date: Clock });
  let hooks = [];
  let cursor = 0;
  let effects = [];
  let pathRef = { current: null };
  const react = {
    useState(initial) {
      const index = cursor++;
      if (!(index in hooks)) hooks[index] = initial;
      return [hooks[index], value => { hooks[index] = typeof value === 'function' ? value(hooks[index]) : value; }];
    },
    useEffect: fn => effects.push(fn),
    useRef: () => pathRef,
  };
  const jsx = (type, props) => ({ type, props });
  const modules = new Map([
    ['react', react], ['react/jsx-runtime', { jsx, jsxs: jsx }],
    ['next/navigation', { usePathname: () => location.pathname }], ['seo', { SITE_URL: origin }],
  ]);
  function load(id) {
    const name = id.replace(/^(@\/lib\/|\.\/)/, '');
    if (modules.has(name)) return modules.get(name);
    assert.ok(sources.has(name), `Unexpected dependency: ${id}`);
    const exports = {};
    modules.set(name, exports);
    runInContext(sources.get(name), realm)(exports, load);
    return exports;
  }
  const SiteEvents = load('SiteEvents').default;
  const Page = load('StartSetupPage').default;
  let cleanup;
  function view(next = location.pathname, remount = false) {
    cleanup?.();
    if (remount) pathRef = { current: null };
    location.pathname = next;
    effects = [];
    SiteEvents();
    const [effect] = effects;
    const firstCleanup = effect();
    firstCleanup?.();
    cleanup = effect(); // React effect replay, with the same ref.
  }
  function render() {
    cursor = 0;
    effects = [];
    return Page({ locale });
  }
  function mount() {
    hooks = [];
    render();
    for (const effect of effects) { effect(); effect(); }
  }
  function controls() {
    const buttons = [];
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node?.props) return;
      if (node.type === 'button') buttons.push(node.props);
      visit(node.props.children);
    }
    visit(render());
    const checks = buttons.filter(button => 'aria-pressed' in button);
    assert.equal(checks.length, 5);
    return {
      checks,
      confirm: buttons.find(button => 'aria-disabled' in button),
      reset: buttons.find(button => button.children === (locale === 'zh' ? '重置清单' : 'Reset checklist')),
      copy: buttons[0],
    };
  }
  function click(button, trusted = true) { return button.onClick({ isTrusted: trusted }); }
  function fill() {
    for (let i = 0; i < 5; i++) {
      const button = controls().checks[i];
      if (!button['aria-pressed']) click(button);
    }
  }
  const standard = () => requests.map(request => request.body).filter(body => standardNames.includes(body.name));
  view();
  mount();
  return {
    path, local, session, window, document, requests, external, controls, click, fill, mount, view, standard,
    names: () => standard().map(body => body.name),
    time: value => { now = value; },
    dispatch: (name, event) => listeners.get(name)?.(event),
  };
}

// Exercise the actual server whitelist, with an in-memory D1 stub and no network.
const ingestion = {};
const server = createContext({ Request, Response, TextDecoder, Uint8Array, crypto: { getRandomValues: bytes => bytes } });
runInContext(sources.get('ingestion'), server)(ingestion, () => { throw new Error('Unexpected server dependency'); });
async function assertAccepted(request) {
  const { url, init, body } = request;
  assert.equal(url, '/api/_site/events');
  assert.equal(init.method, 'POST');
  assert.equal(init.credentials, 'omit');
  assert.equal(init.mode, 'same-origin');
  assert.equal(init.referrerPolicy, 'no-referrer');
  assert.equal(init.keepalive, true);
  assert.equal(body.sid, '');
  assert.deepEqual(Object.keys(body).sort(), ['name', 'path', 'props', 'sid']);
  let stored;
  const DB = { prepare: () => ({ bind: (...args) => ({ run: async () => {
    stored = args;
    return { success: true, meta: { changes: 1 } };
  } }) }) };
  const response = await ingestion.onRequestPost({ request: new Request(origin + url, init), env: { DB } });
  assert.equal(response.status, 201);
  assert.equal(stored[1], body.name);
  assert.equal(stored[2], body.path);
  assert.deepEqual(JSON.parse(stored[3]), body.props);
  assert.equal(stored[5], '');
}

for (const locale of ['en', 'zh']) {
  const variant = `locale:${locale}`;
  const first = browser(locale, { query: '?token=not-for-analytics&utm_source=guide&utm_content=not-a-placement' });
  first.view();
  first.view(first.path, true);
  first.mount();
  assert.deepEqual(first.names(), ['page_view']);
  assert.deepEqual(first.standard()[0].props, { entrance: true, utm_source: 'guide', variant });
  first.click(first.controls().confirm);
  await first.click(first.controls().copy);
  assert.deepEqual(first.names(), ['page_view']);
  assert.ok(first.external.includes('first_run_verified_attempt_blocked'));
  assert.ok(first.external.includes('install_command_copy'));
  assert.ok(first.requests.some(({ body }) => body.name === 'copy_install_command'));
  first.time(epoch + 2500);
  const toggle = first.controls().checks[0];
  first.click(toggle);
  first.click(toggle);
  assert.deepEqual(first.names(), ['page_view', 'task_start']);
  assert.deepEqual(first.standard()[1].props, { variant: `${variant},elapsed_s:2` });
  assert.equal(JSON.parse(first.local.get(progressKey)).runtimeChosen, true);
  const saved = { local: first.local, session: first.session };
  const reload = browser(locale, { ...saved, navigation: 'reload', now: epoch + 5000 });
  assert.deepEqual(reload.names(), []);
  assert.equal(reload.controls().checks[0]['aria-pressed'], true);
  reload.fill();
  assert.deepEqual(reload.names(), []);
  assert.ok(reload.external.includes('first_run_checklist_complete'));
  const resume = browser(locale, { ...saved, now: epoch + 12000 });
  assert.deepEqual(resume.names(), ['page_view']);
  assert.equal(resume.controls().confirm['aria-disabled'], false);
  resume.time(epoch + 15700);
  const confirm = resume.controls().confirm;
  resume.click(confirm);
  resume.click(confirm);
  resume.mount();
  resume.click(resume.controls().confirm);
  assert.deepEqual(resume.names(), ['page_view', 'task_complete']);
  assert.deepEqual(resume.standard()[1].props, { variant: `${variant},elapsed_s:15` });
  assert.ok(resume.external.includes('first_reply_verified_click'));
  assert.ok(resume.external.includes('start_setup_completed'));
  assert.ok(resume.requests.some(({ body }) => body.name === 'first_run_verified'));
  assert.ok(resume.requests.some(({ body }) => body.name === 'conversion_goal'));
  assert.ok(!resume.external.includes('task_complete'));
  for (const run of [first, reload, resume]) {
    for (const request of run.requests.filter(({ body }) => standardNames.includes(body.name))) {
      assert.equal(request.body.path, run.path);
      assert.ok(!request.init.body.includes('not-for-analytics'));
      await assertAccepted(request);
    }
  }

  const again = browser(locale, { ...saved, navigation: 'back_forward', now: epoch + 20000 });
  again.click(again.controls().confirm);
  assert.deepEqual(again.names(), ['page_view']);
  again.click(again.controls().reset);
  assert.equal(again.local.has(progressKey), false);
  again.fill();
  assert.deepEqual(again.names(), ['page_view', 'task_start']);
  again.click(again.controls().confirm);
  assert.deepEqual(again.names(), standardNames);
  const completedReload = browser(locale, { ...saved, navigation: 'reload' });
  completedReload.click(completedReload.controls().confirm);
  assert.deepEqual(completedReload.names(), []);

  const restored = browser(locale, { local: new Map([[progressKey, JSON.stringify(full)]]) });
  assert.deepEqual(restored.names(), ['page_view']);
  restored.click(restored.controls().confirm, false);
  assert.deepEqual(restored.names(), ['page_view']);
  restored.click(restored.controls().confirm);
  assert.deepEqual(restored.names(), ['page_view', 'task_complete']);
  const automatic = browser(locale);
  for (let i = 0; i < 5; i++) automatic.click(automatic.controls().checks[i], false);
  assert.deepEqual(automatic.names(), ['page_view']);

  for (const mode of ['blocked', 'read-only']) {
    const blocked = browser(locale, { storage: mode });
    blocked.fill();
    const button = blocked.controls().confirm;
    blocked.click(button);
    blocked.click(button);
    blocked.mount();
    blocked.fill();
    blocked.click(blocked.controls().confirm);
    assert.deepEqual(blocked.names(), standardNames);
    blocked.click(blocked.controls().reset);
    blocked.fill();
    blocked.click(blocked.controls().confirm);
    assert.deepEqual(blocked.names(), [...standardNames, 'task_start', 'task_complete']);
  }
  const missing = browser(locale, { navigation: 'reload', storage: 'blocked' });
  missing.fill();
  missing.click(missing.controls().confirm);
  assert.deepEqual(missing.names(), ['task_start', 'task_complete']);
  for (const body of missing.standard()) assert.deepEqual(body.props, { variant });
  const clock = browser(locale);
  clock.time(epoch - 1000);
  clock.fill();
  assert.deepEqual(clock.standard()[1].props, { variant });
  clock.time(epoch + 1000000000);
  clock.click(clock.controls().confirm);
  assert.deepEqual(clock.standard()[2].props, { variant: `${variant},elapsed_s:86400` });

  const unknown = browser(locale, { navigation: null });
  assert.deepEqual(unknown.names(), ['page_view']);
  const fallback = { local: unknown.local, session: unknown.session, navigation: null };
  assert.deepEqual(browser(locale, fallback).names(), []);
  assert.deepEqual(browser(locale, { ...fallback, legacy: 0 }).names(), ['page_view']);
  assert.deepEqual(browser(locale, { ...fallback, legacy: 1 }).names(), []);
  const routes = browser(locale, { navigation: 'reload' });
  routes.view('/resources');
  routes.view(routes.path);
  routes.dispatch('pageshow', { persisted: false });
  routes.dispatch('pageshow', { persisted: true });
  assert.deepEqual(routes.standard().map(body => body.path), ['/resources', routes.path, routes.path]);
  assert.deepEqual(routes.standard()[0].props, {});
  assert.deepEqual(routes.standard()[1].props, { variant });
  const prerender = browser(locale, { prerender: true });
  assert.deepEqual(prerender.names(), []);
  prerender.document.prerendering = false;
  prerender.dispatch('prerenderingchange');
  assert.deepEqual(prerender.names(), ['page_view']);

  for (const exclusion of [
    { origin: 'https://preview.invalid' }, { navigator: { webdriver: true } },
    { navigator: { globalPrivacyControl: true } }, { navigator: { doNotTrack: '1' } },
    { navigator: { userAgent: 'HeadlessChrome' } }, { query: '?sample=1' },
    { query: '?preview=1' }, { query: '?probe=1' }, { query: '?__shipsite_qa_visit=test' },
    { query: '?consent=denied' },
  ]) {
    const excluded = browser(locale, exclusion);
    excluded.fill();
    excluded.click(excluded.controls().confirm);
    assert.deepEqual(excluded.names(), [], JSON.stringify(exclusion));
    assert.deepEqual([...excluded.local.keys()], [progressKey]);
  }
  const revoked = browser(locale);
  revoked.window.navigator.globalPrivacyControl = true;
  revoked.fill();
  revoked.click(revoked.controls().confirm);
  assert.deepEqual(revoked.names(), ['page_view']);
}

console.log('Setup analytics regression tests passed (isolated EN/ZH transport).');
