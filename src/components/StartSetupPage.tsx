'use client';

import { useEffect, useRef, useState } from 'react';
import { Locale } from '@/lib/i18n';
import { trackConversionGoal, trackEvent } from '@/lib/analytics';
import { resetSetupTracking, trackSetupTask } from '@/lib/setup-analytics';

interface StartSetupPageProps {
  locale: Locale;
}

// Installation command reference: https://docs.openclaw.ai/install
const installCommands = {
  bash: 'curl -fsSL https://openclaw.ai/install.sh | bash',
  powershell: 'iwr -useb https://openclaw.ai/install.ps1 | iex',
} as const;
type Shell = keyof typeof installCommands;
const shellOptions = Object.keys(installCommands) as Shell[];

const checklistStorageKey = 'openclaw101:start:checklist:v1';
const emptyChecklist = {
  runtimeChosen: false,
  modelReady: false,
  botReady: false,
  installCopied: false,
  replyChecked: false,
};

type Checklist = typeof emptyChecklist;
type ChecklistId = keyof Checklist;
const checklistIds = Object.keys(emptyChecklist) as ChecklistId[];

function readChecklist(): Checklist | null {
  try {
    const raw = window.localStorage.getItem(checklistStorageKey);
    if (raw === null) return null;

    const stored: unknown = JSON.parse(raw);
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return null;

    const entries = Object.entries(stored);
    if (entries.length === 0 || entries.length > checklistIds.length) return null;

    // Rebuild from known boolean flags only, never spread a stored object into state.
    const flags = { ...emptyChecklist };
    for (const [key, value] of entries) {
      const id = checklistIds.find((candidate) => candidate === key);
      if (!id || typeof value !== 'boolean') return null;
      flags[id] = value;
    }
    return flags;
  } catch {
    return null;
  }
}

function persistChecklist(flags: Checklist | null): boolean {
  try {
    const storage = window.localStorage;
    if (flags === null) {
      storage.removeItem(checklistStorageKey);
      return storage.getItem(checklistStorageKey) === null;
    }

    const payload = JSON.stringify(flags);
    storage.setItem(checklistStorageKey, payload);
    return storage.getItem(checklistStorageKey) === payload;
  } catch {
    return false;
  }
}

const copy = {
  en: {
    badge: '10-minute first assistant onboarding',
    title: 'Build your first OpenClaw AI assistant in 10 minutes',
    subtitle:
      'The fastest path from zero to a working private assistant: pick where it runs, create a Telegram bot, run one install command, finish the wizard, then send the first message.',
    primaryCta: 'Open the full Day 2 setup guide',
    secondaryCta: 'Start the 7-day path',
    guideHref: '/day/2',
    pathHref: '/#getting-started',
    noteTitle: 'Answer first: what do I need before starting?',
    note:
      'A computer or small cloud server, one AI model login or API key, and a Telegram bot token. If you use Windows, OpenClaw can run on native Windows; WSL2 is optional, not required.',
    stepsTitle: 'The 10-minute route',
    steps: [
      ['runtime', '1', 'Choose where the assistant lives', 'Use native Windows for a quick trial, or a small Ubuntu cloud server for 24/7 availability. WSL2 is optional.'],
      ['access', '2', 'Prepare model and Telegram access', 'Use a Claude subscription OAuth flow when available, or prepare an API key. Create a bot with @BotFather and keep the token private.'],
      ['install', '3', 'Run one install command', 'The install script pulls dependencies and enters the interactive QuickStart wizard automatically.'],
      ['first-message', '4', 'Send the first message', 'After Telegram admin setup, message your bot and verify that your assistant answers from your own runtime.'],
    ],
    checklistTitle: 'First-run checklist',
    checklist: {
      runtimeChosen: 'Runtime chosen',
      modelReady: 'Model access ready',
      botReady: 'Telegram bot token stored privately',
      installCopied: 'Install command copied',
      replyChecked: 'First reply verified',
    },
    checklistSaved: 'Saved on this device',
    checklistSaveFailed: 'Could not update progress on this device. Changes may be lost on reload.',
    resetChecklist: 'Reset checklist',
    proofTitle: 'What counts as a verified first run?',
    proof: [
      ['install', 'Install copied', 'You copied the command and ran it in your own terminal.'],
      ['first-message', 'Telegram replied', 'Your bot answered from the machine or server you control.'],
      ['trouble', 'Errors have a next step', 'If the reply fails, check token, allowlist, model access, and terminal logs before reinstalling.'],
    ],
    troubleTitle: 'If the first reply fails',
    trouble: ['Check the bot token and admin allowlist', 'Confirm the model login/API key is still valid', 'Restart OpenClaw and read the terminal error before reinstalling'],
    rescueTitle: 'Common first-run fixes',
    rescueIntro: 'Most failed first replies come from one of four checks. Use this rail before reinstalling.',
    rescue: [
      ['token', 'Bot token mismatch', 'Regenerate only if the token was pasted into the wrong runtime. Otherwise update the local config and restart.'],
      ['allowlist', 'Admin allowlist missing', 'Confirm your Telegram user ID is in the allowlist before testing from another account.'],
      ['model', 'Model login expired', 'Run the provider auth/status command and refresh OAuth or API key only when it reports expired.'],
      ['process', 'OpenClaw process stopped', 'Restart the process and check the latest terminal log before changing configuration.'],
    ],
    commandLabel: 'Install command',
    shellLabels: {
      bash: 'Bash (macOS, Linux or WSL2)',
      powershell: 'PowerShell (native Windows)',
    },
    copyCommand: 'Copy install command',
    copied: '✓ Copied',
    botfatherCta: 'Open @BotFather in Telegram ↗',
    trust: ['Native Windows supported', 'QuickStart wizard', 'Telegram first channel', 'No platform lock-in'],
    safetyTitle: 'Do not paste secrets into public chats',
    safety:
      'Bot tokens and API keys should stay in your local terminal or server environment only. The tutorial masks all example tokens.',
  },
  zh: {
    badge: '10 分钟首次助手上手',
    title: '10 分钟搭建你的第一个 OpenClaw AI 助手',
    subtitle:
      '从零到可对话的最快路径：选运行环境，创建 Telegram Bot，执行一行安装命令，完成向导，然后发出第一条消息。',
    primaryCta: '打开第 2 天完整教程',
    secondaryCta: '回到 7 天路径',
    guideHref: '/zh/day/2',
    pathHref: '/zh#getting-started',
    noteTitle: '先给答案：开始前要准备什么？',
    note:
      '一台电脑或小云服务器、一个 AI 模型登录/API Key、一个 Telegram Bot Token。Windows 用户可以直接用原生 Windows，WSL2 是可选项，不是必装项。',
    stepsTitle: '10 分钟路线',
    steps: [
      ['runtime', '1', '选择助手住在哪里', '快速体验可用原生 Windows；想 24 小时在线，选一台小 Ubuntu 云服务器。WSL2 是可选项。'],
      ['access', '2', '准备模型和 Telegram', '有 Claude 订阅优先走 OAuth 登录；没有订阅再准备 API Key。用 @BotFather 创建 Bot，并保管好 token。'],
      ['install', '3', '执行一行安装命令', '安装脚本会处理依赖，并自动进入 QuickStart 交互式配置向导。'],
      ['first-message', '4', '发送第一条消息', '配置 Telegram 管理员后，给你的 Bot 发消息，确认助手从你的运行环境回复。'],
    ],
    checklistTitle: '首次运行检查清单',
    checklist: {
      runtimeChosen: '已选择运行环境',
      modelReady: '模型访问已准备',
      botReady: 'Telegram Bot Token 已私密保存',
      installCopied: '安装命令已复制',
      replyChecked: '第一条回复已验证',
    },
    checklistSaved: '进度已保存在此设备上',
    checklistSaveFailed: '无法更新此设备上的进度，刷新后可能会丢失本次更改。',
    resetChecklist: '重置清单',
    proofTitle: '什么才算首次运行已验证？',
    proof: [
      ['install', '已复制并执行安装命令', '安装命令已在你自己的终端里运行，不是在网页里点过就算完成。'],
      ['first-message', 'Telegram 已真实回复', '你的 Bot 从本机或服务器上的 OpenClaw 进程发回了第一条消息。'],
      ['trouble', '失败也有下一步', '如果没有回复，先查 token、allowlist、模型访问和终端日志，再决定是否重装。'],
    ],
    troubleTitle: '如果第一条回复失败',
    trouble: ['检查 Bot Token 和管理员 allowlist', '确认模型登录/API Key 仍然有效', '先重启 OpenClaw 并阅读终端错误，不要盲目重装'],
    rescueTitle: '首次运行常见修复',
    rescueIntro: '第一条回复失败通常不是要重装，而是下面四类检查没过。先按这里排查。',
    rescue: [
      ['token', 'Bot Token 不匹配', '只有 token 粘到错误运行环境时才重新生成；多数情况是更新本地配置并重启。'],
      ['allowlist', '管理员 allowlist 缺失', '确认你的 Telegram user ID 已加入 allowlist，再从同一个账号测试。'],
      ['model', '模型登录过期', '先运行 provider auth/status 检查；只有明确过期时才刷新 OAuth 或 API Key。'],
      ['process', 'OpenClaw 进程停止', '先重启进程并看最新终端日志，不要直接改配置或重装。'],
    ],
    commandLabel: '安装命令',
    shellLabels: {
      bash: 'Bash（macOS、Linux 或 WSL2）',
      powershell: 'PowerShell（原生 Windows）',
    },
    copyCommand: '复制安装命令',
    copied: '✓ 已复制',
    botfatherCta: '打开 Telegram @BotFather ↗',
    trust: ['支持原生 Windows', 'QuickStart 向导', 'Telegram 首选通道', '不绑定平台'],
    safetyTitle: '不要把 secrets 发到公开聊天里',
    safety:
      'Bot Token 和 API Key 只应该留在你的本地终端或服务器环境里。教程里的 token 示例都已脱敏。',
  },
} as const;

const leadOptions = {
  en: [
    {
      title: 'Want a guided setup?',
      body: 'Use the course path when you want a structured first assistant build instead of debugging alone.',
      label: 'View the OpenClaw course',
      href: 'https://xiaomo.dev/course/openclaw-ai-assistant/?utm_source=openclaw101&utm_medium=start_page&utm_campaign=first_run_rescue',
      eventName: 'course_click',
    },
    {
      title: 'Need community help?',
      body: 'Join the community after you have a screenshot or log from your first-run attempt.',
      label: 'Open community',
      href: 'https://discord.com/invite/clawd?utm_source=openclaw101&utm_medium=start_page&utm_campaign=first_run_rescue',
      eventName: 'community_click',
    },
    {
      title: 'Compare nearby tools',
      body: 'Browse Skill Hub CN when your next step is prompt packs, agent skills, or workflow templates.',
      label: 'Browse Skill Hub CN',
      href: 'https://www.skill-cn.com?utm_source=openclaw101&utm_medium=start_page&utm_campaign=product_referral',
      eventName: 'product_referral',
    },
  ],
  zh: [
    {
      title: '想有人带着跑通？',
      body: '如果不想独自排错，用训练营路径完成第一个 AI 助手闭环。',
      label: '查看 OpenClaw 实战训练营',
      href: 'https://xiaomo.dev/course/openclaw-ai-assistant/?utm_source=openclaw101&utm_medium=zh_start_page&utm_campaign=first_run_rescue',
      eventName: 'course_click',
    },
    {
      title: '需要社区协助？',
      body: '先准备首次运行截图或终端日志，再到社区提问，排错效率更高。',
      label: '打开社区',
      href: 'https://discord.com/invite/clawd?utm_source=openclaw101&utm_medium=zh_start_page&utm_campaign=first_run_rescue',
      eventName: 'community_click',
    },
    {
      title: '继续找技能/工作流？',
      body: '去 Skill Hub 中国浏览 Prompt、Agent Skills 和工作流模板。',
      label: '浏览 Skill Hub 中国',
      href: 'https://www.skill-cn.com?utm_source=openclaw101&utm_medium=zh_start_page&utm_campaign=product_referral',
      eventName: 'product_referral',
    },
  ],
} as const;

export default function StartSetupPage({ locale }: StartSetupPageProps) {
  const t = copy[locale];
  const pagePath = locale === 'zh' ? '/zh/start' : '/start';
  const [shell, setShell] = useState<Shell>('bash');
  const command = installCommands[shell];
  const [copied, setCopied] = useState(false);
  const copyRequest = useRef(0);
  const [checkedItems, setCheckedItems] = useState<Checklist | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'failed' | null>(null);
  const [verificationHint, setVerificationHint] = useState(false);
  const completedCount = checklistIds.filter((id) => checkedItems?.[id]).length;
  const canVerifyFirstReply = completedCount === checklistIds.length;

  // Restore only after hydration. Writes and checklist events belong to user actions.
  useEffect(() => {
    const restored = readChecklist();
    setCheckedItems(restored ?? emptyChecklist);
    setSaveStatus(restored ? 'saved' : null);
  }, []);

  const selectShell = (next: Shell) => {
    // Invalidate pending writes and timers, even when switching back to the same shell.
    copyRequest.current += 1;
    setCopied(false);
    setShell(next);
  };

  const copyInstallCommand = async () => {
    const request = ++copyRequest.current;
    try {
      await navigator.clipboard.writeText(command);
      trackEvent('install_command_copy', { locale, page: pagePath, source: 'start_page' });
      trackEvent('copy_install_command', { locale, page: pagePath, source: 'start_page' });
      trackEvent('first_run_install_copy', { locale, page: pagePath, source: 'start_page' });
      if (request !== copyRequest.current) return;
      setCopied(true);
      window.setTimeout(() => {
        if (request === copyRequest.current) setCopied(false);
      }, 2000);
    } catch {
      if (request === copyRequest.current) setCopied(false);
    }
  };

  const toggleChecklistItem = (id: ChecklistId, intentional: boolean) => {
    if (checkedItems === null) return;
    if (intentional) trackSetupTask(locale, 'task_start');

    const nextChecked = !checkedItems[id];
    const nextItems = { ...checkedItems, [id]: nextChecked };
    const nextCount = completedCount + (nextChecked ? 1 : -1);
    setCheckedItems(nextItems);
    setVerificationHint(false);
    setSaveStatus(persistChecklist(nextItems) ? 'saved' : 'failed');

    const item = t.checklist[id];
    trackEvent('checklist_item_toggle', {
      locale,
      page: pagePath,
      item,
      checked: nextChecked,
    });
    trackEvent('first_run_checklist_progress', {
      locale,
      page: pagePath,
      item,
      checked: nextChecked,
      checked_count: nextCount,
      total_count: checklistIds.length,
    });
    if (nextChecked && nextCount === checklistIds.length) {
      trackEvent('first_run_checklist_complete', {
        locale,
        page: pagePath,
        total_count: checklistIds.length,
      });
    }
  };

  const resetChecklist = (intentional: boolean) => {
    if (intentional) resetSetupTracking(locale);
    setCheckedItems(emptyChecklist);
    setVerificationHint(false);
    setSaveStatus(persistChecklist(null) ? null : 'failed');
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <section className="relative overflow-hidden px-4 py-24 sm:py-32">
        <div
          className="absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.24), rgba(16,185,129,0.10), transparent 68%)' }}
        />
        <div className="relative mx-auto max-w-5xl">
          <a href={locale === 'zh' ? '/zh' : '/'} className="mb-10 inline-flex text-sm text-white/60 hover:text-white">
            ← OpenClaw 101
          </a>
          <div className="inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-200">
            {t.badge}
          </div>
          {locale === 'en' ? (
            <a href="/openclaw-tutorial" className="ml-0 mt-3 inline-flex rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm font-semibold text-blue-200 transition hover:bg-blue-400/15 sm:ml-3 sm:mt-0">
              OpenClaw tutorial for beginners →
            </a>
          ) : null}
          <h1 className="mt-8 max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
            {t.title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-white/72 sm:text-xl">
            {t.subtitle}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href={t.guideHref}
              onClick={() => {
                trackEvent('start_cta_click', { locale, page: pagePath, target: t.guideHref });
                trackEvent('day2_guide_click', { locale, page: pagePath, target: t.guideHref });
              }}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-500"
            >
              {t.primaryCta} →
            </a>
            <a
              href={t.pathHref}
              onClick={() => trackEvent('start_cta_click', { locale, page: pagePath, target: t.pathHref })}
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-4 font-bold text-white/80 transition hover:border-white/35 hover:text-white"
            >
              {t.secondaryCta}
            </a>
          </div>
          <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 lg:hidden">
            <h2 className="text-base font-black text-emerald-100">{t.noteTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-emerald-50/75">{t.note}</p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-4">
            {t.trust.map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/70">
                ✓ {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-24">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 [overflow-wrap:anywhere] lg:grid-cols-[minmax(0,1fr)_360px] [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-emerald-300">
          <div className="min-w-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:p-8">
            <h2 className="text-2xl font-black">{t.stepsTitle}</h2>
            <div className="mt-6 space-y-4">
              {t.steps.map(([id, number, title, desc]) => (
                <article
                  key={id}
                  id={id}
                  className="scroll-mt-24 rounded-2xl border border-white/10 bg-gray-900/70 p-4 sm:p-5"
                >
                  <div className="flex gap-3 sm:gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500 font-black">
                      {number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-white">{title}</h3>
                      <p className="mt-2 text-sm leading-6 text-white/62">{desc}</p>
                      {id === 'access' ? (
                        <a
                          href="https://t.me/BotFather"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackEvent('botfather_click', {
                              locale,
                              page: pagePath,
                              source: 'access_step',
                              target: 'https://t.me/BotFather',
                            })
                          }
                          className="mt-3 inline-flex max-w-full items-center gap-1 whitespace-normal rounded-lg border border-sky-300/25 bg-sky-300/10 px-3 py-1.5 text-xs font-bold text-sky-100 transition hover:bg-sky-300/15"
                        >
                          {t.botfatherCta}
                        </a>
                      ) : null}
                      <div className="mt-3 inline-flex rounded-full border border-white/10 px-3 py-1.5 text-xs font-bold text-blue-200">
                        {locale === 'zh' ? `第 ${number} 步` : `Step ${number}`}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="min-w-0 space-y-6">
            <div className="hidden rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-6 lg:block">
              <h2 className="text-xl font-black text-emerald-100">{t.noteTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-emerald-50/75">{t.note}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <fieldset className="min-w-0">
                <legend className="mb-2 text-sm font-semibold text-white/75">{t.commandLabel}</legend>
                {shellOptions.map((option) => (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm transition ${shell === option ? 'bg-emerald-300/10 text-emerald-100' : 'text-white/75 hover:bg-white/[0.04]'}`}
                  >
                    <input
                      type="radio"
                      name="install-shell"
                      value={option}
                      checked={shell === option}
                      onChange={() => selectShell(option)}
                      className="h-4 w-4 shrink-0 accent-emerald-400"
                    />
                    {t.shellLabels[option]}
                  </label>
                ))}
              </fieldset>
              <pre
                tabIndex={0}
                role="region"
                aria-label={`${t.commandLabel}: ${t.shellLabels[shell]}`}
                className="mt-3 w-full max-w-full overflow-x-auto whitespace-pre-wrap rounded-2xl bg-black/60 p-4 text-sm text-emerald-200 [overflow-wrap:anywhere]"
              ><code>{command}</code></pre>
              <button
                type="button"
                onClick={copyInstallCommand}
                aria-live="polite"
                className="mt-3 w-full whitespace-normal rounded-xl border border-emerald-300/25 bg-emerald-300/10 px-4 py-3 text-sm font-bold text-emerald-100 transition hover:bg-emerald-300/15"
              >
                {copied ? t.copied : t.copyCommand}
              </button>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="min-w-0 text-lg font-black">{t.checklistTitle}</h2>
                <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-bold text-white/55">
                  {completedCount}/{checklistIds.length}
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-white/68">
                {checklistIds.map((id) => (
                  <li key={id}>
                    <button
                      type="button"
                      disabled={checkedItems === null}
                      aria-pressed={checkedItems?.[id] ?? false}
                      onClick={(event) => toggleChecklistItem(id, event.isTrusted)}
                      className="flex w-full items-center gap-2 whitespace-normal rounded-lg px-2 py-1 text-left transition hover:bg-white/[0.04]"
                    >
                      <span aria-hidden="true" className="shrink-0 text-emerald-300">{checkedItems?.[id] ? '☑' : '□'}</span>
                      <span className="min-w-0">{t.checklist[id]}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs leading-5">
                <span role="status" className={`min-w-0 flex-1 ${saveStatus === 'failed' ? 'text-amber-200' : 'text-emerald-200'}`}>
                  {saveStatus === 'saved' ? t.checklistSaved : saveStatus === 'failed' ? t.checklistSaveFailed : null}
                </span>
                <button
                  type="button"
                  disabled={checkedItems === null}
                  onClick={(event) => resetChecklist(event.isTrusted)}
                  className="shrink-0 rounded-lg px-2 py-2 font-semibold text-white/65 transition hover:bg-white/[0.04] hover:text-white"
                >
                  {t.resetChecklist}
                </button>
              </div>
              <button
                type="button"
                onClick={(event) => {
                  if (!canVerifyFirstReply) {
                    setVerificationHint(true);
                    trackEvent('first_run_verified_attempt_blocked', {
                      locale,
                      page: pagePath,
                      source: 'checklist_button',
                      checked_count: completedCount,
                      total_count: checklistIds.length,
                    });
                    return;
                  }
                  setVerificationHint(false);
                  if (event.isTrusted) trackSetupTask(locale, 'task_complete');
                  trackEvent('first_reply_verified_click', { locale, page: pagePath, source: 'checklist_button' });
                  trackEvent('first_run_verified', { locale, page: pagePath, source: 'checklist_button' });
                  trackConversionGoal('first_run_verified', { locale, page: pagePath, source: 'checklist_button' });
                  trackEvent('start_setup_completed', { locale, page: pagePath, source: 'checklist_button' });
                }}
                aria-disabled={!canVerifyFirstReply}
                className={`mt-4 w-full whitespace-normal rounded-xl px-4 py-3 text-sm font-bold text-white transition ${canVerifyFirstReply ? 'bg-blue-600 hover:bg-blue-500' : 'border border-blue-300/20 bg-blue-500/20 cursor-not-allowed'}`}
              >
                {locale === 'zh' ? '我已经收到第一条回复' : 'I got the first reply'}
              </button>
              <p className={`mt-2 text-xs leading-5 ${canVerifyFirstReply ? 'text-blue-100/70' : 'text-blue-200/80'}`}>
                {canVerifyFirstReply
                  ? (locale === 'zh' ? '检查清单已完成，现在可以标记第一条回复为已验证。' : 'Checklist complete. You can now mark the first reply as verified.')
                  : (locale === 'zh' ? `先勾选上面 ${checklistIds.length} 项，再点此按钮，避免将未完成安装误记为完成。` : `Check all ${checklistIds.length} items first, then click this button to avoid counting an incomplete install as done.`)
                }
              </p>
              {!canVerifyFirstReply && verificationHint ? (
                <p className="mt-2 text-xs leading-5 text-blue-100/70">
                  {locale === 'zh'
                    ? '先勾完上面的 5 项，再标记第一条回复已验证，避免把未完成安装误记为完成。'
                    : 'Check all 5 items first, then mark the first reply as verified so incomplete installs are not counted as completed.'}
                </p>
              ) : null}
              <a href="/openclaw-tutorial" className="mt-3 inline-flex max-w-full py-2 text-sm font-semibold text-blue-200 underline decoration-blue-300/40 underline-offset-4 hover:text-blue-100">
                openclaw tutorial
              </a>
            </div>
            <div className="rounded-3xl border border-blue-300/20 bg-blue-300/10 p-6">
              <h2 className="text-lg font-black text-blue-100">{t.proofTitle}</h2>
              <div className="mt-4 space-y-3">
                {t.proof.map(([target, title, body]) => (
                  <a
                    key={target}
                    href={`#${target}`}
                    onClick={() =>
                      trackEvent('first_run_help_click', {
                        locale,
                        page: pagePath,
                        target,
                        source: 'verification_proof',
                      })
                    }
                    className="block rounded-2xl border border-white/10 bg-gray-950/55 p-4 transition hover:border-blue-200/35 hover:bg-blue-300/10"
                  >
                    <div className="text-sm font-bold text-white">{title}</div>
                    <p className="mt-1 text-xs leading-5 text-white/62">{body}</p>
                  </a>
                ))}
              </div>
            </div>
            <div className="rounded-3xl border border-amber-300/20 bg-amber-300/10 p-6">
              <h2 className="text-lg font-black text-amber-100">{t.safetyTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-amber-50/75">{t.safety}</p>
            </div>
            <div id="trouble" className="scroll-mt-24 rounded-3xl border border-rose-300/20 bg-rose-300/10 p-6">
              <h2 className="text-lg font-black text-rose-100">{t.troubleTitle}</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-rose-50/75">
                {t.trouble.map((item) => <li key={item}>• {item}</li>)}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="px-4 pb-24">
        <div className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-black">{t.rescueTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-white/62">{t.rescueIntro}</p>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 [overflow-wrap:anywhere] md:grid-cols-2">
            {t.rescue.map(([id, title, body]) => (
              <a
                key={id}
                href={id === 'process' ? '#trouble' : `#${id === 'token' || id === 'allowlist' || id === 'model' ? 'access' : 'install'}`}
                onClick={() => trackEvent('first_run_help_click', { locale, page: pagePath, source: 'rescue_rail', target: id })}
                className="rounded-2xl border border-white/10 bg-gray-900/70 p-5 transition hover:border-blue-300/35 hover:bg-blue-400/10"
              >
                <div className="text-sm font-black text-blue-200">{title}</div>
                <p className="mt-2 text-sm leading-6 text-white/64">{body}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-24">
        <div className="mx-auto max-w-5xl rounded-3xl border border-blue-300/20 bg-blue-300/10 p-6 sm:p-8">
          <div className="max-w-3xl">
            <div className="text-sm font-bold uppercase tracking-[0.18em] text-blue-200/75">
              {locale === 'zh' ? '低风险下一步' : 'Low-risk next step'}
            </div>
            <h2 className="mt-3 text-2xl font-black">
              {locale === 'zh' ? '首次回复之后，选择一个可追踪动作' : 'After the first reply, choose one trackable action'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/62">
              {locale === 'zh'
                ? '这里不做付款或公开发布，只把课程、社区和产品引用点击记为 lead proxy，方便后续判断 OpenClaw101 的真实承接能力。'
                : 'No payment or public posting here. These course, community, and product-referral clicks are lead proxies so the next review can judge whether OpenClaw101 has real business handoff.'}
            </p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {leadOptions[locale].map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  const page = locale === 'zh' ? '/zh/start' : '/start';
                  const goalType = item.eventName === 'product_referral'
                    ? 'product_referral'
                    : item.eventName === 'course_click'
                      ? 'course'
                      : 'community';

                  trackEvent(item.eventName, {
                    locale,
                    page,
                    source: 'start_lead_proxy_card',
                    target: item.href,
                    utm_medium: locale === 'zh' ? 'zh_start_page' : 'start_page',
                  });
                  trackConversionGoal(goalType, {
                    locale,
                    page,
                    source: 'start_lead_proxy_card',
                    target: item.href,
                  });
                }}
                className="rounded-2xl border border-white/10 bg-gray-950/55 p-5 transition hover:border-blue-200/35 hover:bg-blue-300/10"
              >
                <div className="text-sm font-black text-blue-100">{item.title}</div>
                <p className="mt-2 text-sm leading-6 text-white/62">{item.body}</p>
                <div className="mt-4 text-sm font-bold text-blue-200">{item.label} →</div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
