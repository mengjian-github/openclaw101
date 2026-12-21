import type { Metadata } from 'next';
import Link from 'next/link';
import TutorialTrackedLink from '@/components/TutorialTrackedLink';
import TrackedOutboundLink from '@/components/TrackedOutboundLink';
import { SITE_NAME, SITE_URL, buildPageMetadata, getStructuredDataLanguage } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'OpenClaw Tutorial: Install and First Reply Guide',
  description:
    'OpenClaw tutorial for beginners: install OpenClaw, connect Telegram, choose Windows or server, verify the first assistant reply, and continue the 7-day guide.',
  locale: 'en',
  enPath: '/openclaw-tutorial',
  zhPath: '/zh/start',
});

const steps = [
  {
    id: 'runtime',
    title: 'Choose your runtime',
    body: 'Use native Windows for a local first run, or a small Ubuntu server when you want a 24/7 assistant. WSL2 is optional, not mandatory.',
    href: '/start#runtime',
  },
  {
    id: 'access',
    title: 'Prepare model and Telegram access',
    body: 'Sign in to a supported model provider or prepare an API key. Create a private Telegram bot with BotFather and keep the token out of public chats.',
    href: '/start#access',
  },
  {
    id: 'install',
    title: 'Install OpenClaw',
    body: 'Run the installer, complete the QuickStart wizard, and verify that your config is stored on your own computer or server.',
    href: '/start#install',
  },
  {
    id: 'first-message',
    title: 'Send the first assistant message',
    body: 'Message your bot, check that OpenClaw replies from your runtime, then continue through the 7-day guide to add skills, memory, and proactive workflows.',
    href: '/start#first-message',
  },
];

const proofPoints = [
  'Native Windows is a valid first-run path; WSL2 is optional, not required.',
  'The first success signal is a real Telegram reply from the OpenClaw runtime you control.',
  'The /start checklist records install-copy, checklist progress, and first-run verification events.',
];

const faq = [
  {
    question: 'Is this OpenClaw tutorial for beginners?',
    answer:
      'Yes. Start with /start if you only want the fastest first-run checklist, or follow the 7-day path when you want installation, skills, integrations, and automation in order.',
  },
  {
    question: 'What is the fastest OpenClaw tutorial path?',
    answer:
      'The fastest OpenClaw tutorial path is: create a Telegram bot, choose native Windows or a small server, run the installer, finish QuickStart, then verify a real first assistant reply.',
  },
  {
    question: 'Do I need Linux or WSL2 to run OpenClaw?',
    answer:
      'No. OpenClaw can run on native Windows for a first local setup. A Linux server is useful when you want an assistant that stays online all day.',
  },
  {
    question: 'What should I prepare before installing OpenClaw?',
    answer:
      'Prepare one runtime machine, one model login or API key, and one Telegram bot token. Never paste tokens into public channels or shared screenshots.',
  },
  {
    question: 'Where should I go after the first reply works?',
    answer:
      'Continue to Day 3 through Day 7 to customize the assistant soul, connect tools, install skills, and build proactive workflows.',
  },
  {
    question: 'Is the Telegram bot required?',
    answer:
      'Telegram is the fastest first channel because BotFather makes setup predictable. After the first run, you can explore Feishu, DingTalk, email, browser automation, and other integrations.',
  },
  {
    question: 'Can I run OpenClaw on a cheap cloud server?',
    answer:
      'Yes. A small Ubuntu server is enough for a personal assistant that stays online. Start local first if you only want to test the workflow.',
  },
  {
    question: 'How do I know the setup really worked?',
    answer:
      'The first proof is a real reply from your Telegram bot, sent by the OpenClaw runtime you control. Do not count installation as complete until that reply works.',
  },
];

const diagnostics = [
  {
    id: 'installation-failure',
    label: 'Installation failure',
    title: 'The installer failed or the OpenClaw command was not found',
    check: 'Open a new terminal in the same environment where you ran the installer and check whether the CLI is available:',
    command: 'openclaw --version',
    expected: 'A version number means the CLI is available in this shell. It does not mean onboarding finished or the gateway is running.',
    next: 'If the shell still cannot find OpenClaw, use the official install guide to check the installer error and the PATH instructions for your platform before retrying. If a version appears but the wizard never finished, follow the onboarding steps in that guide instead of reinstalling.',
    source: 'OpenClaw installation guide',
    href: 'https://docs.openclaw.ai/install',
  },
  {
    id: 'gateway-not-running',
    label: 'Gateway not running',
    title: 'OpenClaw is installed, but the gateway is not responding',
    check: 'On the machine that should be running the gateway, check the service and its connection probe:',
    command: 'openclaw gateway status',
    expected: 'For a healthy local background service, look for a running runtime and a successful RPC probe. A running service alone does not mean the gateway is reachable.',
    next: 'If the service is installed but stopped, start it with `openclaw gateway start` and check its status again. If the service is missing, follow the gateway guide for your platform. If the service is running but the probe still fails, inspect the latest gateway error with `openclaw logs --follow` if reachable, or use the service log location shown by the status command if it is not.',
    source: 'OpenClaw gateway troubleshooting',
    href: 'https://docs.openclaw.ai/gateway/troubleshooting',
  },
  {
    id: 'telegram-no-reply',
    label: 'Telegram no reply',
    title: 'The gateway responds, but your Telegram bot does not reply',
    check: 'Send a private message to your own bot, then check the Telegram channel from the gateway machine:',
    command: 'openclaw channels status --probe',
    expected: 'Look for a configured, running Telegram channel and a successful probe. That checks the channel connection, not whether your Telegram account is authorized or your model can answer.',
    next: 'If the probe reports a bot authentication error, check locally that the configured token belongs to the intended bot. If it reports a network error, check outbound access to Telegram from the gateway machine. If the probe succeeds and you use DM pairing, run `openclaw pairing list telegram` and approve only a request you recognize as your own. If you use an allowlist, check that your numeric Telegram user ID is included without opening access to everyone. If access is correct but there is still no reply, watch `openclaw logs --follow` while resending one DM and address the error it reports. For example, follow your model provider’s sign-in steps if the log reports a model authentication error.',
    source: 'OpenClaw Telegram setup and troubleshooting',
    href: 'https://docs.openclaw.ai/channels/telegram',
  },
];

const decisionTable = [
  ['Fast local test', 'Native Windows', 'You only need a quick first reply and do not need 24/7 uptime yet.'],
  ['Always-on assistant', 'Small Ubuntu server', 'You want Telegram to answer while your laptop is closed.'],
  ['Team or advanced workflows', 'Server + monitored process', 'You plan to add scheduled tasks, browser automation, or shared workflows.'],
];

const videoComparisonRows = [
  ['freeCodeCamp-style walkthroughs', 'Good for broad AI agent context', 'Use this page when you need the OpenClaw-specific first-run checklist and verification signals.'],
  ['YouTube setup videos', 'Good for watching terminal flow', 'Use this page when you need copyable steps, troubleshooting branches, and schema-friendly FAQ answers.'],
  ['Official docs', 'Best for reference depth', 'Use this page as the beginner bridge before you read every config option.'],
];

const conversionContractRows = [
  ['course_click', 'Course intent', 'Reader wants a guided setup path after reading the tutorial.'],
  ['community_click', 'Community help intent', 'Reader has a first-run problem and wants troubleshooting help.'],
  ['product_referral', 'Workflow/catalog intent', 'Reader is ready to browse adjacent skills, prompts, or workflow templates.'],
  ['first_run_verified', 'First-run success', 'Reader marked the first Telegram reply as verified on the checklist page.'],
];


const dayPathLinks = [
  { day: 1, title: 'Meet OpenClaw' },
  { day: 2, title: 'Build Your Assistant in 10 Minutes' },
  { day: 3, title: 'Give Your Assistant a Soul' },
  { day: 4, title: 'Connect Your Digital Life' },
  { day: 5, title: 'Unlock the Skill Tree' },
  { day: 6, title: 'Make Your Assistant Work Proactively' },
  { day: 7, title: 'Advanced Techniques & Future Outlook' },
];

const nextStepCards = [
  {
    title: 'Need the shortest route?',
    body: 'Use the /start checklist. It tracks install-copy, checklist progress, and first-reply verification as separate conversion signals.',
    href: '/start',
    label: 'Open /start checklist',
    intent: 'start_checklist',
  },
  {
    title: 'Prefer the full course?',
    body: 'Follow Day 1–Day 7 when you want soul design, tool access, skills, memory, and automation after setup.',
    href: '/#getting-started',
    label: 'View the 7-day path',
    intent: 'seven_day_path',
  },
  {
    title: 'Exploring the ecosystem?',
    body: 'Browse curated resources after your first reply works: official docs, GitHub, cloud guides, and community learning links.',
    href: '/resources',
    label: 'Browse resources',
    intent: 'resources',
  },
];

const leadProxyCards = [
  {
    title: 'Guided course path',
    body: 'For readers who want a complete first-assistant build with fewer dead ends.',
    href: 'https://xiaomo.dev/course/openclaw-ai-assistant/?utm_source=openclaw101&utm_medium=openclaw_tutorial&utm_campaign=lead_proxy',
    label: 'View course',
    eventName: 'course_click' as const,
  },
  {
    title: 'Community troubleshooting',
    body: 'Describe the symptom and what you checked. Keep tokens, keys, pairing codes, and raw logs private.',
    href: 'https://discord.com/invite/clawd?utm_source=openclaw101&utm_medium=openclaw_tutorial&utm_campaign=lead_proxy',
    label: 'Open community',
    eventName: 'community_click' as const,
  },
  {
    title: 'Skill and workflow catalog',
    body: 'For readers who already got a first reply and now need reusable skills or workflows.',
    href: 'https://www.skill-cn.com?utm_source=openclaw101&utm_medium=openclaw_tutorial&utm_campaign=product_referral',
    label: 'Browse Skill Hub CN',
    eventName: 'product_referral' as const,
  },
];

const capabilityCards = [
  {
    id: 'self-hosted',
    title: 'Self-hosted by default',
    body: 'open claw ai runs on your own Windows machine or Ubuntu server, so your config and memory stay where you put them.',
    source: 'OpenClaw installation guide',
    href: 'https://docs.openclaw.ai/install',
  },
  {
    id: 'chat-channels',
    title: 'Connects to your chat apps',
    body: 'OpenClaw attaches to Telegram first, plus other channels, so one assistant answers where you already talk.',
    source: 'OpenClaw Telegram setup',
    href: 'https://docs.openclaw.ai/channels/telegram',
  },
  {
    id: 'skill-marketplace',
    title: 'Skill marketplace',
    body: 'Community skills extend OpenClaw with calendar, scraping, and automation recipes you can install and audit before use.',
    source: 'OpenClaw skills documentation',
    href: 'https://docs.openclaw.ai',
  },
];

const capabilityChecks = [
  'Self-hosted: the installer writes config to your own machine or server — verify with `openclaw --version` and your config path.',
  'Chat apps: run `openclaw channels status --probe` and look for a running Telegram channel with a successful probe.',
  'Skill marketplace: open a skill listing, read its source, then install only what you have reviewed.',
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      '@id': `${SITE_URL}/openclaw-tutorial#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'OpenClaw 101', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'OpenClaw Tutorial', item: `${SITE_URL}/openclaw-tutorial` },
      ],
    },
    {
      '@type': 'HowTo',
      '@id': `${SITE_URL}/openclaw-tutorial#howto`,
      name: 'OpenClaw Tutorial: Beginner Setup Guide',
      description: 'Install OpenClaw, connect Telegram, and send the first assistant message with a verified first-run checklist.',
      inLanguage: getStructuredDataLanguage('en'),
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
      step: steps.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.title,
        text: step.body,
        url: `${SITE_URL}${step.href}`,
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/openclaw-tutorial#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
    {
      '@type': ['Article', 'TechArticle'],
      '@id': `${SITE_URL}/openclaw-tutorial#article`,
      headline: 'OpenClaw Tutorial: Beginner Setup Guide',
      description: 'Install OpenClaw, connect Telegram, verify the first assistant reply, and continue through the 7-day learning path.',
      datePublished: '2026-06-30',
      dateModified: '2026-07-07',
      inLanguage: getStructuredDataLanguage('en'),
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}/openclaw-tutorial`,
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/openclaw-tutorial#software`,
      name: 'OpenClaw',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Windows, Linux, macOS',
      isAccessibleForFree: true,
      url: 'https://openclaw.ai',
    },
  ],
};

export default function OpenClawTutorialPage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden px-4 py-24 sm:py-32">
        <div
          className="absolute left-1/2 top-0 h-[460px] w-[780px] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.24), rgba(16,185,129,0.12), transparent 70%)' }}
        />
        <div className="relative mx-auto max-w-5xl">
          <Link href="/" className="mb-10 inline-flex text-sm text-white/60 hover:text-white">
            ← OpenClaw 101
          </Link>
          <div className="inline-flex rounded-full border border-blue-400/25 bg-blue-400/10 px-4 py-2 text-sm font-semibold text-blue-200">
            Beginner setup and troubleshooting
          </div>
          <h1 className="mt-8 max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
            OpenClaw Tutorial: Install, Connect Telegram, Verify the First Assistant Reply
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-blue-100/80">
            Short version: open claw ai is a self-hosted open-source assistant you install once, connect to your chat apps, and extend with skills — then verify one real reply.
          </p>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-white/72 sm:text-xl">
            This OpenClaw tutorial is built for beginners who want the fastest reliable first run: install OpenClaw, choose a runtime, connect Telegram, and verify the first assistant reply before continuing into the 7-day course.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <TutorialTrackedLink href="/start" source="hero_primary" intent="start_checklist" className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-500">
              Start the 10-minute checklist →
            </TutorialTrackedLink>
            <TutorialTrackedLink href="/#getting-started" source="hero_secondary" intent="seven_day_path" className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-4 font-bold text-white/80 transition hover:border-white/35 hover:text-white">
              Follow the 7-day path
            </TutorialTrackedLink>
          </div>
        </div>
      </section>

      <section id="answer-first" aria-labelledby="answer-first-heading" className="scroll-mt-8 px-4 pb-20">
        <div className="mx-auto max-w-5xl space-y-12">
          <div className="max-w-3xl">
            <h2 id="answer-first-heading" className="text-3xl font-black">Straight answer: what OpenClaw is and what problem it solves</h2>
            <p className="mt-3 leading-7 text-white/70">
              OpenClaw (also searched as open claw or open claw ai) is an open-source AI assistant framework that runs on hardware you control. It solves the problem of a chatbot that forgets context, lives only inside one vendor app, and cannot act: OpenClaw keeps memory on your machine, answers through your own chat channels, and executes real tasks with tools and skills. Verify it yourself: the official repository is{' '}
              <a href="https://github.com/openclaw/openclaw" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">github.com/openclaw/openclaw</a>{' '}
              and the docs live at{' '}
              <a href="https://docs.openclaw.ai" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">docs.openclaw.ai</a>.
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-black">Three verifiable capabilities</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {capabilityCards.map((card) => (
                <article key={card.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <h3 className="text-lg font-black text-white">{card.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/62">{card.body}</p>
                  <a href={card.href} className="mt-4 inline-flex text-sm font-bold text-blue-300 underline underline-offset-4 hover:text-blue-200">
                    Check source: {card.source} →
                  </a>
                </article>
              ))}
            </div>
            <ul className="mt-5 max-w-3xl space-y-2 text-sm leading-6 text-white/65">
              {capabilityChecks.map((item) => (
                <li key={item}>• {item.split('`').map((part, index) => index % 2 === 0 ? part : (
                  <code key={index} className="text-emerald-200">{part}</code>
                ))}</li>
              ))}
            </ul>
          </div>

          <div className="max-w-3xl">
            <h2 className="text-3xl font-black">How it differs from an ordinary chatbot</h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
              <div className="grid gap-3 border-b border-white/10 p-4 md:grid-cols-[150px_1fr_1fr]">
                <div className="text-sm font-black text-white">Ordinary chatbot</div>
                <div className="text-sm leading-6 text-white/62">Runs inside one vendor app; memory and data stay on their servers.</div>
                <div className="text-sm leading-6 text-white/62">Cannot install audited skills or act on your own machine.</div>
              </div>
              <div className="grid gap-3 p-4 md:grid-cols-[150px_1fr_1fr]">
                <div className="text-sm font-black text-emerald-200">OpenClaw / open claw ai</div>
                <div className="text-sm leading-6 text-white/62">Self-hosted: config, memory, and logs stay on your Windows box or Ubuntu server.</div>
                <div className="text-sm leading-6 text-white/62">Answers in your Telegram (and other channels), runs tools, and grows via the skill marketplace.</div>
              </div>
            </div>
          </div>

          <div className="max-w-3xl">
            <h2 className="text-3xl font-black">Real example: first message and reply side by side</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-blue-200/75">You send (Telegram DM)</div>
                <p className="mt-3 leading-7 text-white/75">“List three OpenClaw skills I could install for my calendar and check tomorrow’s weather.”</p>
              </div>
              <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-6">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200/75">Your OpenClaw runtime replies</div>
                <p className="mt-3 leading-7 text-emerald-50/80">“Here are three candidate skills with their sources, and tomorrow’s forecast for your city. Install any only after reading the skill source.”</p>
              </div>
            </div>
            <p className="mt-4 leading-7 text-white/65">
              The reply above is the verification target: it must come from the open claw runtime on your machine, not from a demo video. Reproduce it by following the checklist below.
            </p>
          </div>

          <div className="max-w-3xl">
            <h2 className="text-3xl font-black">Checklist steps from the 10-minute quickstart</h2>
            <ol className="mt-4 space-y-3 leading-7 text-white/70">
              <li>1. Choose your runtime — native Windows or a small Ubuntu server (<TutorialTrackedLink href="/start#runtime" source="six_sections" intent="open_checklist_section" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">/start#runtime</TutorialTrackedLink>).</li>
              <li>2. Prepare model access and a private Telegram bot token (<TutorialTrackedLink href="/start#access" source="six_sections" intent="open_checklist_section" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">/start#access</TutorialTrackedLink>).</li>
              <li>3. Run the install command and finish the QuickStart wizard (<TutorialTrackedLink href="/start#install" source="six_sections" intent="open_checklist_section" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">/start#install</TutorialTrackedLink>).</li>
              <li>4. Send one message to your bot and confirm the reply comes from your runtime (<TutorialTrackedLink href="/start#first-message" source="six_sections" intent="first_reply_check" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">/start#first-message</TutorialTrackedLink>).</li>
            </ol>
            <TutorialTrackedLink href="/start" source="six_sections" intent="start_checklist" className="mt-5 inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-500">
              Open the 10-minute checklist →
            </TutorialTrackedLink>
          </div>

          <div className="max-w-3xl">
            <h2 className="text-3xl font-black">On to Lesson 1 and the 7-day path</h2>
            <p className="mt-3 leading-7 text-white/70">
              After the first reply works, start the course at Lesson 1, then continue through the 7-day path in order.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <TutorialTrackedLink href="/day/1" source="six_sections" intent="day_1_guide" className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-6 py-4 font-bold text-gray-950 transition hover:bg-emerald-400">
                Lesson 1: Meet OpenClaw →
              </TutorialTrackedLink>
              <TutorialTrackedLink href="/#getting-started" source="six_sections" intent="seven_day_path" className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-4 font-bold text-white/80 transition hover:border-white/35 hover:text-white">
                View the 7-day path →
              </TutorialTrackedLink>
              <TutorialTrackedLink href="/start" source="six_sections" intent="start_checklist" className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-4 font-bold text-white/80 transition hover:border-white/35 hover:text-white">
                10-minute checklist →
              </TutorialTrackedLink>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-20">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            <h2 className="text-2xl font-black">OpenClaw first-run tutorial path</h2>
            {steps.map((step, index) => (
              <article key={step.id} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 font-black">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{step.title}</h3>
                    <p className="mt-2 leading-7 text-white/68">{step.body}</p>
                    <TutorialTrackedLink href={step.href} eventName="tutorial_step_click" source={`step_${step.id}`} intent="open_checklist_section" className="mt-4 inline-flex text-sm font-bold text-blue-300 hover:text-blue-200">
                      Open checklist section →
                    </TutorialTrackedLink>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className="space-y-5">
            <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-6">
              <h2 className="text-xl font-black text-emerald-100">Fast answer</h2>
              <p className="mt-3 text-sm leading-6 text-emerald-50/75">
                If you already know your runtime and have a Telegram bot token, go directly to /start. If not, use this OpenClaw tutorial first and choose the right path.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <h2 className="text-lg font-black">Source freshness</h2>
              <p className="mt-3 text-sm leading-6 text-white/62">
                This route is aligned with the current OpenClaw101 first-run contract: native Windows is supported, WSL2 is optional, and the first proof is a real Telegram reply.
              </p>
            </div>
            <div className="rounded-3xl border border-blue-400/20 bg-blue-400/10 p-6">
              <h2 className="text-lg font-black text-blue-100">Why this OpenClaw tutorial is different</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-blue-50/75">
                {proofPoints.map((point) => (
                  <li key={point}>• {point}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section id="first-reply-troubleshooting" aria-labelledby="troubleshooting-heading" className="scroll-mt-8 px-4 pb-20">
        <div className="mx-auto max-w-5xl [overflow-wrap:anywhere]">
          <h2 id="troubleshooting-heading" className="text-3xl font-black">Troubleshoot your first OpenClaw reply</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/70">
            Start with the symptom you see. If more than one applies, check installation first, then the gateway, then Telegram. Keep bot tokens, API keys, pairing codes, and raw diagnostic output private.
          </p>
          <nav aria-label="First-reply troubleshooting symptoms" className="mt-4">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {diagnostics.map(({ id, label }) => (
                <li key={id}><a href={`#${id}`} className="text-blue-300 underline underline-offset-4 hover:text-blue-200">{label}</a></li>
              ))}
            </ul>
          </nav>
          <div className="mt-6 grid grid-cols-1 gap-4">
            {diagnostics.map((diagnostic) => (
              <article key={diagnostic.id} className="min-w-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:p-6">
                <h3 id={diagnostic.id} className="scroll-mt-8 text-xl font-black">{diagnostic.title}</h3>
                <div className="mt-3 max-w-3xl space-y-3 leading-7 text-white/75">
                  <p><strong className="text-white">Check:</strong> {diagnostic.check}</p>
                  <pre className="max-w-full whitespace-pre-wrap break-words rounded-xl bg-gray-950 p-3 text-sm leading-6 text-emerald-200"><code>{diagnostic.command}</code></pre>
                  <p><strong className="text-white">Expected:</strong> {diagnostic.expected}</p>
                  <p>
                    <strong className="text-white">Next:</strong>{' '}
                    {diagnostic.next.split('`').map((part, index) => index % 2 === 0 ? part : (
                      <code key={index} className="text-emerald-200">{part}</code>
                    ))}
                  </p>
                  <p><a href={diagnostic.href} className="text-blue-300 underline underline-offset-4 hover:text-blue-200">{diagnostic.source}</a></p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-5 max-w-3xl leading-7 text-white/70">
            After addressing the error, return to the{' '}
            <TutorialTrackedLink href="/start#first-message" source="troubleshooting" intent="first_reply_check" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">
              first-message step in the setup checklist
            </TutorialTrackedLink>{' '}
            and mark the first reply verified only after your bot answers.
          </p>
        </div>
      </section>

      <section className="px-4 pb-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-3xl font-black">Continue with the 7-day OpenClaw course</h2>
            <p className="mt-3 leading-7 text-white/62">
              After the first reply works, follow the full path in order. Each day builds on the previous setup: soul design, digital life access, skills, proactive jobs, and automation.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dayPathLinks.map((item) => (
              <article key={item.day} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200/75">Day {item.day}</div>
                <h3 className="mt-2 text-base font-black text-white">{item.title}</h3>
                <TutorialTrackedLink href={`/day/${item.day}`} eventName="tutorial_step_click" source="day_path_grid" intent={`day_${item.day}_guide`} className="mt-4 inline-flex text-sm font-bold text-blue-300 hover:text-blue-200">
                  Open Day {item.day} →
                </TutorialTrackedLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-20">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h2 className="text-2xl font-black">How this tutorial complements videos and docs</h2>
            <p className="mt-3 leading-7 text-white/62">
              The current SERP is dominated by broad tutorials and videos. OpenClaw101 should win the specific first-run job: choose a runtime, connect Telegram, copy one command, and verify the first reply.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
              {videoComparisonRows.map(([source, strength, useThisPage]) => (
                <div key={source} className="grid gap-3 border-b border-white/10 p-4 last:border-b-0 md:grid-cols-[190px_1fr_1fr]">
                  <div className="text-sm font-black text-white">{source}</div>
                  <div className="text-sm leading-6 text-white/62">{strength}</div>
                  <div className="text-sm leading-6 text-emerald-100/75">{useThisPage}</div>
                </div>
              ))}
            </div>
          </div>
          <aside className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-6">
            <h2 className="text-xl font-black text-emerald-100">Internal links to reduce dead ends</h2>
            <div className="mt-4 space-y-3 text-sm leading-6 text-emerald-50/75">
              <TutorialTrackedLink href="/day/2" source="comparison_rail" intent="day2_setup" className="block rounded-xl border border-emerald-300/15 bg-emerald-300/10 px-4 py-3 font-bold text-emerald-100 hover:bg-emerald-300/15">
                Day 2 setup guide →
              </TutorialTrackedLink>
              <TutorialTrackedLink href="/resources" source="comparison_rail" intent="resource_hub" className="block rounded-xl border border-emerald-300/15 bg-emerald-300/10 px-4 py-3 font-bold text-emerald-100 hover:bg-emerald-300/15">
                Resource hub →
              </TutorialTrackedLink>
              <TutorialTrackedLink href="/start#first-message" source="comparison_rail" intent="first_reply_check" className="block rounded-xl border border-emerald-300/15 bg-emerald-300/10 px-4 py-3 font-bold text-emerald-100 hover:bg-emerald-300/15">
                First reply checklist →
              </TutorialTrackedLink>
            </div>
          </aside>
        </div>
      </section>

      <section className="px-4 pb-20">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <h2 className="text-2xl font-black">Which OpenClaw setup path should I choose?</h2>
            <p className="mt-3 leading-7 text-white/62">
              Beginners usually lose time by choosing a runtime before deciding what “success” means. Pick the smallest path that proves a real assistant reply, then upgrade only when you need uptime.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
              {decisionTable.map(([goal, path, reason]) => (
                <div key={goal} className="grid gap-3 border-b border-white/10 p-4 last:border-b-0 md:grid-cols-[170px_170px_1fr]">
                  <div className="text-sm font-black text-white">{goal}</div>
                  <div className="text-sm font-bold text-emerald-200">{path}</div>
                  <div className="text-sm leading-6 text-white/62">{reason}</div>
                </div>
              ))}
            </div>
          </div>
          <aside className="rounded-3xl border border-blue-400/20 bg-blue-400/10 p-6">
            <h2 className="text-xl font-black text-blue-100">Conversion signals now tracked</h2>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-blue-50/75">
              <li>• Install command copied</li>
              <li>• Checklist progress and first-reply verification</li>
              <li>• Course, community, consulting, and product referral clicks</li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="px-4 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-black">Choose your next step</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {nextStepCards.map((card) => (
              <article key={card.title} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <h3 className="text-lg font-black text-white">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/62">{card.body}</p>
                <TutorialTrackedLink href={card.href} source="next_step_card" intent={card.intent} className="mt-5 inline-flex text-sm font-bold text-blue-300 hover:text-blue-200">
                  {card.label} →
                </TutorialTrackedLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-20">
        <div className="mx-auto max-w-5xl rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-6 sm:p-8">
          <div className="max-w-3xl">
            <div className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-200/75">Lead proxy, no paid action</div>
            <h2 className="mt-3 text-2xl font-black">If the OpenClaw tutorial worked, route the next intent</h2>
            <p className="mt-3 text-sm leading-6 text-white/62">
              These links do not trigger payment or public posting. They turn course interest, community help, and product-referral intent into measurable lead proxies for the next site review.
            </p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {leadProxyCards.map((card) => (
              <article key={card.href} className="rounded-2xl border border-white/10 bg-gray-950/55 p-5">
                <h3 className="text-lg font-black text-white">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/62">{card.body}</p>
                <TrackedOutboundLink eventName={card.eventName} source="openclaw_tutorial_lead_proxy" analyticsTarget={card.href} locale="en" href={card.href} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex text-sm font-bold text-emerald-200 hover:text-emerald-100">
                  {card.label} →
                </TrackedOutboundLink>
              </article>
            ))}
          </div>
          <div className="mt-6 overflow-hidden rounded-2xl border border-emerald-300/15 bg-gray-950/35">
            {conversionContractRows.map(([eventName, leadType, meaning]) => (
              <div key={eventName} className="grid gap-2 border-b border-emerald-300/10 p-4 last:border-b-0 md:grid-cols-[180px_170px_1fr]">
                <div className="font-mono text-xs text-emerald-100">{eventName}</div>
                <div className="text-sm font-bold text-white">{leadType}</div>
                <div className="text-sm leading-6 text-white/62">{meaning}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="first-message-example" aria-labelledby="first-message-example-heading" className="scroll-mt-8 px-4 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 id="first-message-example-heading" className="text-3xl font-black">Send the first assistant message: full before-and-after</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/70">
            This openclaw tutorial step is where install OpenClaw work pays off. Send one private DM to your bot and compare before and after.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-blue-200/75">Before (you send, Telegram DM)</div>
              <p className="mt-3 leading-7 text-white/75">“List three OpenClaw skills I could install for my calendar and check tomorrow’s weather.”</p>
            </div>
            <div className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-6">
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200/75">After (your runtime replies)</div>
              <p className="mt-3 leading-7 text-emerald-50/80">“Here are three candidate skills with their sources, and tomorrow’s forecast for your city. Install any only after reading the skill source.”</p>
            </div>
          </div>
          <p className="mt-4 max-w-3xl leading-7 text-white/65">
            That reply is your openclaw first reply success signal: it must come from the OpenClaw runtime you control, not a demo. Once it appears, your install OpenClaw work counts as verified.
          </p>
        </div>
      </section>

      <section id="installer-failure" aria-labelledby="installer-failure-heading" className="scroll-mt-8 px-4 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 id="installer-failure-heading" className="text-3xl font-black">Three reasons the installer fails or the command is not found</h2>
          <ol className="mt-4 max-w-3xl space-y-3 leading-7 text-white/70">
            <li>1. The installer itself errored mid-run — read the installer output before retrying instead of rerunning blindly.</li>
            <li>2. The CLI installed but your current shell cannot find it — open a new terminal and check PATH instructions for your platform.</li>
            <li>3. The wizard never finished after the binary worked — complete the QuickStart onboarding steps instead of reinstalling.</li>
          </ol>
          <p className="mt-4 max-w-3xl leading-7 text-white/65">
            Verify with <code className="text-emerald-200">openclaw --version</code>, then continue to the gateway checks below.
          </p>
        </div>
      </section>

      <section id="gateway-order" aria-labelledby="gateway-order-heading" className="scroll-mt-8 px-4 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 id="gateway-order-heading" className="text-3xl font-black">Order of checks when the gateway is not responding</h2>
          <ol className="mt-4 max-w-3xl space-y-3 leading-7 text-white/70">
            <li>1. Run <code className="text-emerald-200">openclaw gateway status</code> and confirm whether the service exists and is running.</li>
            <li>2. If it is stopped, start it with <code className="text-emerald-200">openclaw gateway start</code>, then check status again.</li>
            <li>3. If it runs but the RPC probe fails, inspect recent output with <code className="text-emerald-200">openclaw logs --follow</code> and address the reported error before testing Telegram.</li>
          </ol>
        </div>
      </section>

      <section id="telegram-checklist" aria-labelledby="telegram-checklist-heading" className="scroll-mt-8 px-4 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 id="telegram-checklist-heading" className="text-3xl font-black">Checklist when your Telegram bot does not reply</h2>
          <ul className="mt-4 max-w-3xl space-y-3 leading-7 text-white/70">
            <li>• Run <code className="text-emerald-200">openclaw channels status --probe</code> and confirm a running Telegram channel with a successful probe.</li>
            <li>• Check locally that the configured token belongs to the intended bot and is not an authentication mismatch.</li>
            <li>• Confirm outbound network access to Telegram from the gateway machine.</li>
            <li>• If you use DM pairing or an allowlist, verify your numeric Telegram user ID is approved — see <code className="text-emerald-200">openclaw pairing list telegram</code>.</li>
            <li>• Resend one DM while watching <code className="text-emerald-200">openclaw logs --follow</code> and fix the specific error the log reports.</li>
          </ul>
        </div>
      </section>

      <section id="day-course-links" aria-labelledby="day-course-links-heading" className="scroll-mt-8 px-4 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 id="day-course-links-heading" className="text-3xl font-black">Internal links to the Day 1–Day 5 English course</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/70">
            After your openclaw first reply is verified, continue the English course in order — each day builds on the previous setup.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dayPathLinks.slice(0, 5).map((item) => (
              <article key={item.day} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200/75">Day {item.day}</div>
                <h3 className="mt-2 text-base font-black text-white">{item.title}</h3>
                <TutorialTrackedLink href={`/day/${item.day}`} eventName="tutorial_step_click" source="day1_day5_links" intent={`day_${item.day}_guide`} className="mt-4 inline-flex text-sm font-bold text-blue-300 hover:text-blue-200">
                  Open Day {item.day} →
                </TutorialTrackedLink>
              </article>
            ))}
          </div>
          <p className="mt-6 max-w-3xl leading-7 text-white/65">
            Need to restart or verify a step first? Go back to the site&apos;s tool:{' '}
            <TutorialTrackedLink href="/" source="day1_day5_links" intent="home_tool" className="text-blue-300 underline underline-offset-4 hover:text-blue-200">OpenClaw 101 home tool</TutorialTrackedLink>.
          </p>
        </div>
      </section>

      <section className="px-4 pb-24">
        <div className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
          <h2 className="text-2xl font-black">OpenClaw tutorial FAQ</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {faq.map((item) => (
              <div key={item.question} className="rounded-2xl border border-white/10 bg-gray-900/70 p-5">
                <h3 className="font-bold text-white">{item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-white/62">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
