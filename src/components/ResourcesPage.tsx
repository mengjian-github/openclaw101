'use client';

import { useMemo, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { getFeaturedResources } from '@/data/resources';

interface ResourcesPageProps {
  locale: 'en' | 'zh';
}

interface Section {
  id: string;
  heading: string;
  body: React.ReactNode;
}

const resourceLinks = getFeaturedResources();

function buildSections(locale: 'en' | 'zh'): Section[] {
  const isZh = locale === 'zh';

  if (isZh) {
    return [
      {
        id: 'first-three',
        heading: '直答：中文读者先看哪三份',
        body: (
          <div className="space-y-3 text-gray-700 leading-relaxed">
            <p>中文读者先按这个顺序看三份：</p>
            <ol className="list-decimal pl-5 space-y-2">
              <li><strong>官方仓库</strong>：github.com/openclaw/openclaw —— 确认项目真实存在、Star 数与更新节奏。</li>
              <li><strong>官方文档</strong>：docs.openclaw.ai —— 安装、Gateway、频道接入的权威说明。</li>
              <li><strong>技能市场</strong>：clawhub.com —— 安装前先读技能源码，再决定是否安装。</li>
            </ol>
            <p className="text-gray-500 text-sm">三份都指向官方域名，任何只给下载包、不给仓库链接的“教程”都要先存疑。</p>
          </div>
        ),
      },
      {
        id: 'official-sources',
        heading: '官方来源逐条核对（仓库、文档、技能市场）',
        body: (
          <div className="space-y-3 text-gray-700 leading-relaxed">
            <ul className="list-disc pl-5 space-y-2">
              <li><a className="text-blue-600 underline" href="https://github.com/openclaw/openclaw" target="_blank" rel="noopener noreferrer">官方 GitHub 仓库</a> —— 核对 README 中的安装命令与许可证。</li>
              <li><a className="text-blue-600 underline" href="https://docs.openclaw.ai" target="_blank" rel="noopener noreferrer">官方文档</a> —— 核对 install、gateway、channels 章节是否与教程步骤一致。</li>
              <li><a className="text-blue-600 underline" href="https://clawhub.com" target="_blank" rel="noopener noreferrer">ClawHub 技能市场</a> —— 核对每个技能的源码仓库与更新时间。</li>
              <li><a className="text-blue-600 underline" href="https://openclaw.ai" target="_blank" rel="noopener noreferrer">OpenClaw 官网</a> —— 核对官方公告与版本信息。</li>
            </ul>
            <p className="text-gray-500 text-sm">核对方法：打开链接后看域名、看仓库 owner、看最近一次提交时间，三项都对得上再往下走。</p>
          </div>
        ),
      },
      {
        id: 'chinese-sources',
        heading: '中文可读来源与其有效性核对',
        body: (
          <div className="space-y-3 text-gray-700 leading-relaxed">
            <p>中文来源按“可读 + 可核对”筛选：</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>云厂商教程</strong>（阿里云、腾讯云、DigitalOcean 中文版）—— 部署步骤具体，但要回到官方仓库确认命令是否仍然有效。</li>
              <li><strong>B 站 / 公众号视频与文章</strong> —— 适合理解概念，安装命令一律以 docs.openclaw.ai 为准。</li>
              <li><strong>本站在 7 天教程</strong> —— <a className="text-blue-600 underline" href="/zh/day/1">第 1 课</a> 起步，每天一课，附可复制命令。</li>
            </ul>
            <p className="text-gray-500 text-sm">有效性核对：查发布日期、查它引用的官方链接是否还存在、查评论区有没有人报同样步骤失败。</p>
          </div>
        ),
      },
      {
        id: 'common-questions',
        heading: '常见中文问题对应站内课程',
        body: (
          <div className="space-y-3 text-gray-700 leading-relaxed">
            <ul className="space-y-2">
              <li>“Windows 需要装 WSL2 吗？” → <a className="text-blue-600 underline" href="/zh/day/2">第 2 课</a>：原生 Windows 即可先跑通，WSL2 可选。</li>
              <li>“Telegram Bot 怎么创建？” → <a className="text-blue-600 underline" href="/zh/start#access">10 分钟清单 · 准备模型和 Telegram</a>。</li>
              <li>“装完没有回复怎么办？” → <a className="text-blue-600 underline" href="/openclaw-tutorial#first-reply-troubleshooting">首次回复排查</a>：安装、Gateway、Telegram 三段定位。</li>
              <li>“技能会不会有安全风险？” → <a className="text-blue-600 underline" href="/zh/day/5">第 5 课</a>：安装前读源码，只装可审计的技能。</li>
            </ul>
          </div>
        ),
      },
      {
        id: 'next-steps',
        heading: '回链中文 10 分钟清单与第 1 课',
        body: (
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>核对完来源之后，直接动手：用中文 10 分钟清单完成第一次对话，再进入第 1 课。</p>
            <div className="flex flex-wrap gap-3">
              <a href="/zh/start" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700">⚡ 中文 10 分钟清单</a>
              <a href="/zh/day/1" className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50">📖 第 1 课：初识 OpenClaw</a>
            </div>
          </div>
        ),
      },
    ];
  }

  return [
    {
      id: 'first-three',
      heading: 'Direct answer: the three files to read first',
      body: (
        <div className="space-y-3 text-gray-700 leading-relaxed">
          <ol className="list-decimal pl-5 space-y-2">
            <li><strong>Official repository</strong>: github.com/openclaw/openclaw — confirm the project, license, and install command.</li>
            <li><strong>Official docs</strong>: docs.openclaw.ai — install, gateway, and channel setup in one place.</li>
            <li><strong>Skills marketplace</strong>: clawhub.com — read a skill&apos;s source before you install it.</li>
          </ol>
          <p className="text-gray-500 text-sm">If a tutorial only offers a download bundle and never links the repository, verify it here first.</p>
        </div>
      ),
    },
    {
      id: 'official-sources',
      heading: 'Official sources, checked one by one',
      body: (
        <ul className="list-disc pl-5 space-y-2 text-gray-700 leading-relaxed">
          <li><a className="text-blue-600 underline" href="https://github.com/openclaw/openclaw" target="_blank" rel="noopener noreferrer">GitHub repository</a></li>
          <li><a className="text-blue-600 underline" href="https://docs.openclaw.ai" target="_blank" rel="noopener noreferrer">Documentation</a></li>
          <li><a className="text-blue-600 underline" href="https://clawhub.com" target="_blank" rel="noopener noreferrer">ClawHub skills marketplace</a></li>
          <li><a className="text-blue-600 underline" href="https://openclaw.ai" target="_blank" rel="noopener noreferrer">Official website</a></li>
        </ul>
      ),
    },
    {
      id: 'chinese-sources',
      heading: 'Chinese-readable sources and how to verify them',
      body: (
        <div className="space-y-3 text-gray-700 leading-relaxed">
          <p>Cloud-vendor tutorials (Alibaba Cloud, Tencent Cloud, DigitalOcean) are readable in Chinese, but re-check every command against the official docs. Videos explain concepts; the install command always comes from docs.openclaw.ai. This site&apos;s own 7-day path starts at <a className="text-blue-600 underline" href="/day/1">lesson 1</a>.</p>
          <p className="text-gray-500 text-sm">Verify: publish date, whether linked official pages still resolve, and whether readers report the same step failing.</p>
        </div>
      ),
    },
    {
      id: 'common-questions',
      heading: 'Common questions mapped to site lessons',
      body: (
        <ul className="space-y-2 text-gray-700 leading-relaxed">
          <li>&ldquo;Do I need WSL2 on Windows?&rdquo; → <a className="text-blue-600 underline" href="/day/2">Day 2</a>: native Windows works first, WSL2 is optional.</li>
          <li>&ldquo;How do I create a Telegram bot?&rdquo; → <a className="text-blue-600 underline" href="/start#access">Checklist · model and Telegram access</a>.</li>
          <li>&ldquo;No reply after install?&rdquo; → <a className="text-blue-600 underline" href="/openclaw-tutorial#first-reply-troubleshooting">First-reply troubleshooting</a>.</li>
          <li>&ldquo;Are skills safe?&rdquo; → <a className="text-blue-600 underline" href="/day/5">Day 5</a>: read the source before installing.</li>
        </ul>
      ),
    },
    {
      id: 'next-steps',
      heading: 'Back to the checklist and lesson 1',
      body: (
        <div className="space-y-4 text-gray-700 leading-relaxed">
          <p>Finish your first conversation with the 10-minute checklist, then start lesson 1.</p>
          <div className="flex flex-wrap gap-3">
            <a href="/start" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700">⚡ 10-minute checklist</a>
            <a href="/day/1" className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50">📖 Lesson 1: Meet OpenClaw</a>
          </div>
        </div>
      ),
    },
  ];
}

export default function ResourcesPage({ locale }: ResourcesPageProps) {
  const isZh = locale === 'zh';
  const sections = useMemo(() => buildSections(locale), [locale]);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return resourceLinks;
    return resourceLinks.filter((r) =>
      `${r.title} ${r.desc} ${r.source} ${r.category}`.toLowerCase().includes(q),
    );
  }, [query]);

  const handleSearch = (value: string) => {
    setQuery(value);
    if (!value.trim()) return;
    trackEvent('resource_search_query', {
      locale,
      source: 'resources_page_search',
      result_count: filtered.length,
    });
    if (filtered.length === 0) {
      trackEvent('resource_no_results', { locale, source: 'resources_page_search' });
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <section className="px-4 pt-24 pb-10 sm:pt-28">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">
            {isZh ? 'OpenClaw 中文资源核对清单' : 'OpenClaw Resource Hub'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            {isZh
              ? '提示：先按下面的顺序核对来源，再用 10 分钟清单完成第一次对话。'
              : 'Hint: verify the sources below in order, then finish your first conversation with the 10-minute checklist.'}
          </p>
          <p className="mt-3 text-sm">
            <a href="/openclaw-tutorial" className="inline-flex items-center rounded text-blue-600 underline py-1 hover:text-blue-700">openclaw tutorial</a>
          </p>
          <div className="mt-6">
            <label htmlFor="resource-search" className="sr-only">
              {isZh ? '搜索资源' : 'Search resources'}
            </label>
            <input
              id="resource-search"
              type="search"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => trackEvent('resource_search_focus', { locale, source: 'resources_page_search' })}
              placeholder={isZh ? '搜索教程、平台、技能…' : 'Search tutorials, platforms, skills…'}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </section>

      <section id="resource-list" className="px-4 pb-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-lg font-bold text-gray-900">
            {isZh ? '收录资源' : 'Curated resources'}
            <span className="ml-2 text-sm font-normal text-gray-400">({filtered.length})</span>
          </h2>
          {filtered.length === 0 ? (
            <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {isZh ? '没有匹配的资源，试试其它关键词。' : 'No matching resources. Try another keyword.'}
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {filtered.map((r) => (
                <li key={r.url}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('resource_click', {
                      locale,
                      page: isZh ? '/zh/resources' : '/resources',
                      source: 'resources_page_list',
                      target: r.url,
                    })}
                    className="block rounded-xl border border-gray-100 bg-gray-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/40"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">{r.source}</span>
                    <h3 className="mt-1 text-sm font-bold text-gray-900">{r.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-500">{r.desc}</p>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="bg-gray-50 px-4 py-12">
        <div className="mx-auto max-w-4xl space-y-10">
          {sections.map((section, index) => (
            <article key={section.id} id={section.id} className="scroll-mt-24">
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-black text-blue-600">{index + 1}</span>
                <h2 className="text-xl font-black text-gray-900 sm:text-2xl">{section.heading}</h2>
              </div>
              <div className="mt-3">{section.body}</div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
