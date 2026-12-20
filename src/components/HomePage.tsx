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
      <Footer locale={locale} dict={dict} />
      <ConsultButton locale={locale} />
    </main>
  );
}
