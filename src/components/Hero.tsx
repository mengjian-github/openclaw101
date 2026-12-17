'use client';

import { stats } from '@/data/resources';
import { Dictionary } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

interface HeroProps {
  locale: 'en' | 'zh';
  dict: Dictionary;
}

export default function Hero({ locale, dict }: HeroProps) {
  const isZh = locale === 'zh';
  const linkFocus = 'scroll-mt-24 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white';

  return (
    // Reserve the expanded Navbar height (56 / 64 / 72px) before centering the content.
    <section className="relative flex min-h-[720px] items-center justify-center hero-glow pt-[calc(env(safe-area-inset-top,0px)+3.5rem)] sm:min-h-[100svh] sm:pt-[calc(env(safe-area-inset-top,0px)+4rem)] md:pt-[calc(env(safe-area-inset-top,0px)+4.5rem)]">
      {/* Floating orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full blur-3xl animate-pulse" style={{ background: 'rgba(37, 99, 235, 0.10)' }} />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl animate-pulse" style={{ background: 'rgba(16, 185, 129, 0.08)', animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl animate-pulse" style={{ background: 'rgba(37, 99, 235, 0.05)', animationDelay: '4s' }} />
      </div>

      <div className="relative z-10 mx-auto w-full min-w-0 max-w-5xl px-4 py-6 text-center [overflow-wrap:anywhere] [--hero-gap:1rem] sm:[--hero-gap:clamp(1.25rem,5svh_-_1.25rem,2rem)]">
        {/* Badge */}
        <div className="mx-auto mb-[var(--hero-gap)] flex w-fit max-w-full items-center gap-2 rounded-2xl border border-slate-600 bg-slate-800 px-4 py-2 sm:rounded-full">
          <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="min-w-0 text-balance text-sm font-medium leading-5 text-slate-100">
            {isZh ? 'OpenClaw 教程 · 10 分钟首次助手上手 · 原生 Windows 可用' : 'OpenClaw tutorial · 10-minute first assistant setup · Native Windows supported'}
          </span>
        </div>

        {/* Main title */}
        <h1 className="mb-3 text-balance text-3xl font-black tracking-tight text-white sm:mb-5 sm:text-5xl md:text-6xl lg:text-7xl lg:leading-[1.06]">
          {isZh ? (
            <>10 分钟搭建你的第一个 <span className="gradient-text">OpenClaw</span> AI 助手</>
          ) : (
            <>Build your first <span className="gradient-text">OpenClaw</span> AI assistant in 10 minutes</>
          )}
        </h1>

        {/* Subtitle */}
        <p className="mb-2 px-2 text-balance text-sm font-semibold text-slate-100 sm:mb-3 sm:text-lg md:text-xl">
          {isZh ? '先完成第一条助手消息，再慢慢掌握 7 天路径。' : 'Get to the first assistant message first, then follow the full 7-day path.'}
        </p>

        {/* Secondary tagline */}
        <p className="mx-auto mb-[var(--hero-gap)] max-w-2xl px-2 text-balance text-sm leading-5 text-slate-200 md:text-base">
          {isZh
            ? '准备运行环境、模型访问和 Telegram Bot Token；执行一行命令，跟随 QuickStart 向导完成配置。'
            : 'Prepare a runtime, model access, and a Telegram bot token; run one command and finish the QuickStart wizard.'
          }
        </p>

        <div className="mx-auto mb-[var(--hero-gap)] max-w-3xl rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-left sm:px-5 sm:py-4">
          <p className="text-sm font-semibold text-emerald-100">
            {isZh ? '先给答案：Windows 不一定要装 WSL2；OpenClaw 可直接跑在原生 Windows。' : 'Answer first: Windows users do not have to install WSL2; OpenClaw can run on native Windows.'}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-emerald-50">
            {isZh ? '如果只是想尽快跑起来，直接用当前电脑即可；如果想 24 小时在线，再选小云服务器。' : 'Use your current computer for the fastest trial; choose a small cloud server only when you want 24/7 availability.'}
          </p>
        </div>

        {/* CTA buttons */}
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <a
            href={isZh ? '/zh/start' : '/openclaw-tutorial'}
            onClick={() => {
              trackEvent('hero_cta_click', {
                locale,
                page: isZh ? '/zh' : '/',
                target: isZh ? '/zh/start' : '/openclaw-tutorial',
                intent: 'primary_tutorial',
              });
              trackEvent('start_cta_click', {
                locale,
                page: isZh ? '/zh' : '/',
                target: isZh ? '/zh/start' : '/openclaw-tutorial',
              });
            }}
            className={`group inline-flex w-full min-w-0 max-w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:w-auto sm:px-6 sm:text-base ${linkFocus}`}
          >
            <span className="min-w-0 text-balance">🚀 {isZh ? '从 OpenClaw 教程开始' : 'OpenClaw tutorial for beginners'}</span>
            <span aria-hidden="true" className="shrink-0 transition-transform duration-300 motion-safe:group-hover:translate-x-1">→</span>
          </a>
          <a
            href={isZh ? '/zh/start' : '/start'}
            onClick={() => {
              trackEvent('hero_cta_click', {
                locale,
                page: isZh ? '/zh' : '/',
                target: isZh ? '/zh/start' : '/start',
                intent: 'setup_checklist',
              });
              trackEvent('start_cta_click', {
                locale,
                page: isZh ? '/zh' : '/',
                target: isZh ? '/zh/start' : '/start',
              });
            }}
            className={`inline-flex min-h-11 min-w-0 max-w-full items-center justify-center rounded-md px-2 py-2 text-balance text-sm font-semibold text-slate-100 underline decoration-slate-400 underline-offset-4 transition-colors hover:text-white hover:decoration-white sm:text-base ${linkFocus}`}
          >
            ⚡ {isZh ? '10 分钟上手清单' : '10-minute setup checklist'}
          </a>
          <a
            href="https://github.com/mengjian-github/openclaw101"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('github_click', { locale, source: 'hero' })}
            className={`hidden min-h-11 items-center justify-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-slate-200 transition-colors hover:text-white hover:underline hover:underline-offset-4 sm:inline-flex ${linkFocus}`}
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            GitHub
          </a>
        </div>

        <div className="mx-auto mt-4 grid max-w-2xl grid-cols-2 gap-2 sm:hidden">
          {[
            isZh ? 'OpenClaw 初学者教程' : 'OpenClaw tutorial for beginners',
            isZh ? '原生 Windows 可用' : 'Native Windows supported',
            isZh ? 'Telegram 首条回复' : 'Telegram first reply',
            '354k+ GitHub stars',
          ].map((chip) => (
            <span key={chip} className="flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-2 py-2 text-xs font-semibold leading-5 text-slate-100">
              <span aria-hidden="true" className="shrink-0 text-emerald-300">✓</span>
              <span className="min-w-0 text-balance">{chip}</span>
            </span>
          ))}
        </div>

        {/* Stats — non-interactive, avoid dead clicks */}
        <div className="mt-6 mx-auto max-w-md grid grid-cols-2 gap-y-4 gap-x-6 sm:hidden cursor-default select-none">
          <div className="text-center">
            <div className="text-xl font-bold" style={{ color: '#fff' }}>{stats.totalResources}+</div>
            <div className="mt-1 text-xs leading-5 text-slate-200">{isZh ? '教程收录' : 'Tutorials'}</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold" style={{ color: '#fff' }}>{isZh ? '7 天' : '7 Days'}</div>
            <div className="mt-1 text-xs leading-5 text-slate-200">{isZh ? '学习路径' : 'Learning Path'}</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold" style={{ color: '#fff' }}>354k+</div>
            <div className="mt-1 text-xs leading-5 text-slate-200">OpenClaw Stars</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold" style={{ color: '#fff' }}>100%</div>
            <div className="mt-1 text-xs leading-5 text-slate-200">{isZh ? '开源免费' : 'Open Source'}</div>
          </div>
        </div>

        {/* Desktop/tablet: inline bar */}
        <div className="hidden sm:mt-[calc(2*var(--hero-gap))] sm:flex flex-wrap items-center justify-center gap-x-8 gap-y-4 md:gap-x-12 cursor-default select-none">
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold" style={{ color: '#fff' }}>{stats.totalResources}+</div>
            <div className="mt-1 text-xs leading-5 text-slate-200">{isZh ? '教程收录' : 'Tutorials'}</div>
          </div>
          <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.1)' }} />
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold" style={{ color: '#fff' }}>{isZh ? '7 天' : '7 Days'}</div>
            <div className="mt-1 text-xs leading-5 text-slate-200">{isZh ? '学习路径' : 'Learning Path'}</div>
          </div>
          <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.1)' }} />
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold" style={{ color: '#fff' }}>354k+</div>
            <div className="mt-1 text-xs leading-5 text-slate-200">OpenClaw Stars</div>
          </div>
          <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.1)' }} />
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold" style={{ color: '#fff' }}>100%</div>
            <div className="mt-1 text-xs leading-5 text-slate-200">{isZh ? '开源免费' : 'Open Source'}</div>
          </div>
        </div>

        {/* Scroll indicator — clickable to reduce dead clicks */}
        <a
          href="#what-is"
          onClick={() => trackEvent('hero_scroll_indicator_click', { locale, page: isZh ? '/zh' : '/' })}
          className={`mt-[var(--hero-gap)] inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-slate-200 hover:text-white motion-safe:animate-bounce focus-visible:animate-none ${linkFocus}`}
          aria-label={isZh ? '向下滚动查看介绍' : 'Scroll down to learn more'}
        >
          <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </a>
      </div>
    </section>
  );
}
