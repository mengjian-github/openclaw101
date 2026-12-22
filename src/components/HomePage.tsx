'use client';

import { useMemo } from 'react';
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
import CopyCodeBlock from './CopyCodeBlock';

interface HomePageProps {
  locale: Locale;
}

/**
 * The first render must produce exactly the same markup on the server and on the
 * client. The locale is a prop fixed by the route entrypoint, so the dictionary
 * is resolved from that prop alone — never from `navigator`, `window.location`
 * or any clock — and memoized so a later re-render cannot swap the first-screen
 * copy. No suppressHydrationWarning is used anywhere: the values are equal on
 * both sides instead of being masked.
 */
export default function HomePage({ locale }: HomePageProps) {
  const dict = useMemo(() => getDictionary(locale), [locale]);

  return (
    <main>
      <Navbar locale={locale} dict={dict} />
      <Hero locale={locale} dict={dict} />
      <section className="px-4 pt-6 sm:pt-8">
        <p className="mx-auto max-w-4xl rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-800">
          Quick answer first: the three sentences below plus the official repo links — verifiable in 10 minutes.
        </p>
      </section>
      <WhatIs locale={locale} dict={dict} />
      {locale === 'en' ? (
        <section id="what-is-openclaw-answer" className="py-12 sm:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">What is OpenClaw?</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              OpenClaw is an open-source AI agent framework that you run on your own computer or server to power a personal assistant. It connects to chat apps like Telegram, Discord, and WhatsApp so your assistant can reply, run skills, and stay online 24/7. Because it is self-hosted, your data and tokens stay under your control. You can verify all of this in the official repository at <a className="text-blue-600 underline" href="https://github.com/openclaw/openclaw" target="_blank" rel="noopener noreferrer">github.com/openclaw/openclaw</a>.
            </p>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Try it: install OpenClaw in three commands</h3>
            <p className="text-gray-700 leading-relaxed mb-2">Follow along — this matches the getting-started guide:</p>
            <CopyCodeBlock eventContext="home_what_is_openclaw">
              <code className="text-emerald-300">{'git clone https://github.com/openclaw/openclaw.git\ncd openclaw\ncp .env.example .env  # then add your API key\ndocker-compose up -d'}</code>
            </CopyCodeBlock>
            <p className="text-gray-700 leading-relaxed">
              Once the service is up, send your first message from your connected chat app — a reply means your install worked.
            </p>
          </div>
        </section>
      ) : null}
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Answer first: what is OpenClaw? (three sentences)</h2>
            <ol className="list-decimal pl-5 space-y-2 text-gray-700 leading-relaxed">
              <li>OpenClaw is an open-source AI assistant framework (the openclaw project) that you run on your own computer or server.</li>
              <li>It connects to Telegram, Discord, WhatsApp and other chat apps, replying and running tasks for you 24/7.</li>
              <li>To try openclaw ai you do not need to write code: run one install command, configure your bot token, and sending your first message means success.</li>
            </ol>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Verifiable sources: official repo and docs links</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Official repository: <a className="text-blue-600 underline" href="https://github.com/openclaw/openclaw" target="_blank" rel="noopener noreferrer">github.com/openclaw/openclaw</a></li>
              <li>Official documentation: <a className="text-blue-600 underline" href="https://docs.openclaw.ai" target="_blank" rel="noopener noreferrer">docs.openclaw.ai</a></li>
              <li>Skills marketplace: <a className="text-blue-600 underline" href="https://clawhub.com" target="_blank" rel="noopener noreferrer">clawhub.com</a></li>
            </ul>
            <p className="mt-3 text-gray-700 leading-relaxed">
              Open each link and check for yourself: whether open claw is open source, which channels it supports, and what skills exist — the repo README and official docs are the source of truth.
            </p>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Real example: first message and its reply</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">You send (first message)</p>
                <p className="text-sm text-gray-800">Hi, what can you do for me today?</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <p className="text-xs font-semibold text-emerald-600 mb-2">OpenClaw replies</p>
                <p className="text-sm text-gray-800">Hey! I can answer questions, draft text, check the weather, run installed skills, and automate tasks on Telegram.</p>
              </div>
            </div>
            <p className="mt-3 text-gray-700 leading-relaxed">
              How to verify: the reply must come from the OpenClaw runtime on your own machine, not someone else&apos;s demo screenshot. Follow the 10-minute checklist at the top of this page; once your first message gets a reply, you are done.
            </p>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Runs natively on Windows — no WSL2 required</h2>
            <p className="text-gray-700 leading-relaxed">
              OpenClaw completes its first install and run directly on native Windows; WSL2 is optional, not required. For the fastest start, use the computer in front of you; only consider a small cloud server when you need 24/7 availability.
            </p>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Common misspellings like openclow / opencalw point to the same project</h2>
            <p className="text-gray-700 leading-relaxed">
              Whether you search openclaw, open claw, or misspell it as openclow or opencalw, it all refers to the same open-source project (official repository github.com/openclaw/openclaw). Trust the repo and docs links given on this page, and never download from sources of unknown origin.
            </p>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Next step</h2>
            <p className="text-gray-700 mb-4">After verifying the answers above, follow along with the site&apos;s own tool: open the OpenClaw tutorial, finish the install, and send your first reply.</p>
            <a href="/openclaw-tutorial" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700">🚀 Open the OpenClaw tutorial</a>
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={dict} />
      <ConsultButton locale={locale} />
    </main>
  );
}
