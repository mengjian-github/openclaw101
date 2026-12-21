import type { Metadata } from 'next';
import HomePage from '@/components/HomePage';
import {
  SITE_NAME,
  SITE_URL,
  buildPageMetadata,
  getStructuredDataLanguage,
} from '@/lib/seo';

// Single source of truth for the English homepage. The server prerender, the
// metadata, the JSON-LD and the client component all read this one constant, so
// the first client render cannot disagree with the exported HTML.
const HOMEPAGE_LOCALE = 'en' as const;

const headline = 'Build Your First AI Assistant in 10 Minutes';
const title = `${SITE_NAME}: ${headline}`;
const baseMetadata = buildPageMetadata({
  title: headline,
  description:
    'Free beginner tutorial for the open-source OpenClaw project: Windows setup, Telegram integration and a 7-day learning path. Official repo: github.com/openclaw/openclaw',
  locale: HOMEPAGE_LOCALE,
  enPath: '/',
  zhPath: '/zh',
});

export const metadata: Metadata = {
  ...baseMetadata,
  title: { absolute: title },
  openGraph: { ...baseMetadata.openGraph, title },
  twitter: { ...baseMetadata.twitter, title },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: 'Master your AI personal assistant in 7 days.',
      inLanguage: getStructuredDataLanguage(HOMEPAGE_LOCALE),
    },
    {
      '@type': 'Course',
      '@id': `${SITE_URL}/#course`,
      url: SITE_URL,
      name: 'OpenClaw 7-Day Tutorial',
      description:
        'Learn to build and customize your own AI personal assistant with OpenClaw in seven practical lessons.',
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_URL,
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'online',
        courseWorkload: 'P7D',
      },
      numberOfLessons: 7,
      isAccessibleForFree: true,
      availableLanguage: ['en', 'zh-CN'],
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is OpenClaw?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'OpenClaw is an open-source AI agent framework for building a self-hosted personal AI assistant that can chat, automate tasks, use tools, and stay online for you.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is OpenClaw free?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. OpenClaw is open source and free to use. You only need to cover model API usage and the machine or server where you run it.',
          },
        },
        {
          '@type': 'Question',
          name: 'How long does the tutorial take?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The tutorial is split into seven focused days so you can learn installation, setup, skills, integrations, and automation step by step.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which AI models does OpenClaw support?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'OpenClaw supports Claude, OpenAI models, Google Gemini, xAI Grok, and other providers available through OpenRouter.',
          },
        },
      ],
    },
    {
      '@type': 'ItemList',
      '@id': `${SITE_URL}/#tutorial-list`,
      name: 'OpenClaw 7-Day Learning Path',
      numberOfItems: 7,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Day 1: Meet OpenClaw',
          url: `${SITE_URL}/day/1`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Day 2: Build Your Assistant in 10 Minutes',
          url: `${SITE_URL}/day/2`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Day 3: Give Your Assistant a Soul',
          url: `${SITE_URL}/day/3`,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: 'Day 4: Connect Your Digital Life',
          url: `${SITE_URL}/day/4`,
        },
        {
          '@type': 'ListItem',
          position: 5,
          name: 'Day 5: Unlock the Skill Tree',
          url: `${SITE_URL}/day/5`,
        },
        {
          '@type': 'ListItem',
          position: 6,
          name: 'Day 6: Make Your Assistant Work Proactively',
          url: `${SITE_URL}/day/6`,
        },
        {
          '@type': 'ListItem',
          position: 7,
          name: 'Day 7: Advanced Techniques & Future Outlook',
          url: `${SITE_URL}/day/7`,
        },
      ],
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePage locale={HOMEPAGE_LOCALE} />
    </>
  );
}
