'use client';

import { Locale, getDictionary } from '@/lib/i18n';
import Navbar from './Navbar';
import Hero from './Hero';
import WhatIs from './WhatIs';
import LearningPath from './LearningPath';
import Skills from './Skills';
import ResourcesSection from './ResourcesSection';
import Community from './Community';
import Footer from './Footer';
import ConsultButton from './ConsultButton';

interface HomePageProps {
  locale: Locale;
}

export default function HomePage({ locale }: HomePageProps) {
  const dict = getDictionary(locale);

  return (
    <main>
      <Navbar locale={locale} dict={dict} />
      <Hero locale={locale} dict={dict} />
      <section className="px-4 pt-6 sm:pt-8">
        <p className="mx-auto max-w-4xl rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-800">
          直答先看：下面的三句话 + 官方仓库链接，10 分钟内就能核对完。
        </p>
      </section>
      <WhatIs locale={locale} dict={dict} />
      <LearningPath locale={locale} dict={dict} />
      <Skills locale={locale} dict={dict} />
      <ResourcesSection locale={locale} dict={dict} />
      <Community locale={locale} dict={dict} />
      <section id="openclaw-ai-answers" className="py-12 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 space-y-10">
          {/* 1. Direct answer with verifiable sources */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Quick answer: what is OpenClaw AI?</h2>
            <p className="text-gray-700 leading-relaxed">
              OpenClaw AI (often searched as &ldquo;open claw ai&rdquo;) is an open-source AI agent framework you self-host, so your personal AI assistant can chat on Telegram, Discord, WhatsApp and more, run skills, and stay online 24/7. You can verify this directly in the official repository (<a className="text-blue-600 underline" href="https://github.com/openclaw/openclaw" target="_blank" rel="noopener noreferrer">github.com/openclaw/openclaw</a>), the official docs (<a className="text-blue-600 underline" href="https://docs.openclaw.ai" target="_blank" rel="noopener noreferrer">docs.openclaw.ai</a>), and the skills marketplace (<a className="text-blue-600 underline" href="https://clawhub.com" target="_blank" rel="noopener noreferrer">clawhub.com</a>).
            </p>
          </div>

          {/* 2. Real first message and reply example */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">A real first message and its reply</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">You send (first message)</p>
                <p className="text-sm text-gray-800">Hi, what can you do for me today?</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <p className="text-xs font-semibold text-emerald-600 mb-2">Your OpenClaw AI assistant replies</p>
                <p className="text-sm text-gray-800">Hey! I can answer questions, draft text, check the weather, run installed skills, and automate tasks on Telegram. Try asking me to summarize a link or set a reminder.</p>
              </div>
            </div>
          </div>

          {/* 3. Three verifiable differences */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Three verifiable differences</h2>
            <ul className="space-y-3 text-gray-700 leading-relaxed">
              <li><strong>Self-hosted:</strong> unlike closed chatbots, OpenClaw runs on your own machine or server &mdash; confirmed by the install guide in <a className="text-blue-600 underline" href="https://docs.openclaw.ai" target="_blank" rel="noopener noreferrer">the official docs</a>.</li>
              <li><strong>Chat-app integration:</strong> it connects to Telegram, Discord, WhatsApp and Signal, not just a web chat box &mdash; see the channel integrations listed in the repo README.</li>
              <li><strong>Skills marketplace:</strong> thousands of community skills are installable from <a className="text-blue-600 underline" href="https://clawhub.com" target="_blank" rel="noopener noreferrer">ClawHub</a>, which a plain chatbot does not offer.</li>
            </ul>
          </div>

          {/* 4. Common misread */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Common misread: official project vs third-party hosted sites</h2>
            <p className="text-gray-700 leading-relaxed">
              The official OpenClaw AI project is only the open-source code at <a className="text-blue-600 underline" href="https://github.com/openclaw/openclaw" target="_blank" rel="noopener noreferrer">github.com/openclaw/openclaw</a> and its docs. Sites that host &ldquo;open claw ai&rdquo; logins for you are third-party services, not the official project &mdash; they handle your tokens and data, so check what you sign up for before using them.
            </p>
          </div>

          {/* 5. Verifiable source list */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Checkable source list</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li><a className="text-blue-600 underline" href="https://github.com/openclaw/openclaw" target="_blank" rel="noopener noreferrer">Official GitHub repository</a></li>
              <li><a className="text-blue-600 underline" href="https://docs.openclaw.ai" target="_blank" rel="noopener noreferrer">Official documentation</a></li>
              <li><a className="text-blue-600 underline" href="https://clawhub.com" target="_blank" rel="noopener noreferrer">ClawHub skills marketplace</a></li>
              <li><a className="text-blue-600 underline" href="https://openclaw.ai" target="_blank" rel="noopener noreferrer">Official website</a></li>
            </ul>
          </div>

          {/* 6. Backlinks to checklist and lesson 1 */}
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Next step</h2>
            <p className="text-gray-700 mb-4">After checking the answer above, finish your first conversation with the site&rsquo;s 10-minute install checklist, then start lesson 1.</p>
            <div className="flex flex-wrap gap-3">
              <a href="/start" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700">⚡ 10-minute install checklist</a>
              <a href="/day/1" className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50">📖 Lesson 1: Meet OpenClaw</a>
            </div>
          </div>
        </div>
      </section>
      <section id="openclaw-answer-first" className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 space-y-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Answer first：OpenClaw 是什么（三句话）</h2>
            <ol className="list-decimal pl-5 space-y-2 text-gray-700 leading-relaxed">
              <li>OpenClaw 是一个开源的 AI 助理框架（openclaw 项目），你把它跑在自己的电脑或服务器上。</li>
              <li>它能接入 Telegram、Discord、WhatsApp 等聊天工具，7×24 小时替你回复和执行任务。</li>
              <li>想体验 openclaw ai，不需要写代码，跑一行安装命令、配好 Bot Token，发第一条消息就算成功。</li>
            </ol>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">可核对来源：官方仓库与文档链接</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>官方仓库：<a className="text-blue-600 underline" href="https://github.com/openclaw/openclaw" target="_blank" rel="noopener noreferrer">github.com/openclaw/openclaw</a></li>
              <li>官方文档：<a className="text-blue-600 underline" href="https://docs.openclaw.ai" target="_blank" rel="noopener noreferrer">docs.openclaw.ai</a></li>
              <li>技能市场：<a className="text-blue-600 underline" href="https://clawhub.com" target="_blank" rel="noopener noreferrer">clawhub.com</a></li>
            </ul>
            <p className="mt-3 text-gray-700 leading-relaxed">
              逐条打开核对即可：open claw 是否开源、支持哪些渠道、有哪些技能，都以仓库 README 和官方文档为准。
            </p>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">真实示例：第一条消息与回复对照</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">你发（第一条消息）</p>
                <p className="text-sm text-gray-800">Hi, what can you do for me today?</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <p className="text-xs font-semibold text-emerald-600 mb-2">OpenClaw 回复</p>
                <p className="text-sm text-gray-800">Hey! I can answer questions, draft text, check the weather, run installed skills, and automate tasks on Telegram.</p>
              </div>
            </div>
            <p className="mt-3 text-gray-700 leading-relaxed">
              核对标准：回复必须来自你自己机器上的 OpenClaw 运行时，而不是别人的演示截图。用首页上方的 10 分钟清单照做，发完第一条消息即可验证。
            </p>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Windows 原生可跑，不必 WSL2</h2>
            <p className="text-gray-700 leading-relaxed">
              OpenClaw 可以直接在原生 Windows 上完成第一次安装和运行，WSL2 是可选项而不是必选项。想尽快跑起来，用当前这台电脑即可；只有需要 7×24 小时在线时，再考虑换一台小云服务器。
            </p>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">常见误写 openclow / opencalw 指向同一项目</h2>
            <p className="text-gray-700 leading-relaxed">
              无论搜 openclaw、open claw，还是误写成 openclow、opencalw，指的都是同一个开源项目（官方仓库 github.com/openclaw/openclaw）。认准本页给出的仓库与文档链接即可，不要从来源不明的站点下载。
            </p>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">下一步</h2>
            <p className="text-gray-700 mb-4">核对完上面的答案后，用站内工具照做：打开 OpenClaw tutorial，完成安装并发出第一条回复。</p>
            <a href="/openclaw-tutorial" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700">🚀 Open the OpenClaw tutorial</a>
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={dict} />
      <ConsultButton locale={locale} />
    </main>
  );
}
