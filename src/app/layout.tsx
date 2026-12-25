import type { Metadata } from 'next';
import Script from 'next/script';
import SiteEvents from '@/components/SiteEvents';
import { analyticsTags, ga4MeasurementId, plausibleScript, siteEventsEndpoint } from '@/lib/site-settings';
import './globals.css';
import {
  DEFAULT_OG_IMAGE,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const CURRENT_SKILLS_COUNT = '5,400+';

const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: `Free 7-day tutorial to master OpenClaw (Clawdbot/Moltbot). Learn to build your own AI personal assistant with installation guides, ${CURRENT_SKILLS_COUNT} community skills, curated resources, automation tips, and step-by-step workflows.`,
  keywords: SITE_KEYWORDS,
  icons: {
    icon: '/favicon.svg',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    siteName: SITE_NAME,
    type: 'website',
    url: SITE_URL,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [DEFAULT_OG_IMAGE],
  },
};

if (googleVerification) {
  siteMetadata.verification = {
    google: googleVerification,
  };
}

export const metadata = siteMetadata;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="google-adsense-account" content="ca-pub-1081201777589554" />
        <meta
          name="ahrefs-site-verification"
          content="fe83b6f67d746fead071d19f28161c6e8c39cc6daa572d4f886a36b52fe204c1"
        />
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1081201777589554"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />

        <meta name="site_events" content={siteEventsEndpoint} />
        <Script id="site-analytics" strategy="beforeInteractive">
          {`(function(w,d){
  if (w.location.origin !== ${JSON.stringify(SITE_URL)}) return;
  function load(src) {
    var script = d.createElement('script');
    script.async = true;
    script.src = src;
    d.head.appendChild(script);
  }

  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || function(){w.dataLayer.push(arguments);};
  w.gtag('js', new Date());
  w.gtag('config', '${ga4MeasurementId}', {send_page_view: false});
  load('https://www.googletagmanager.com/gtag/js?id=${ga4MeasurementId}');

  w.plausible = w.plausible || function(){(w.plausible.q=w.plausible.q||[]).push(arguments);};
  w.plausible.init = w.plausible.init || function(i){w.plausible.o=i||{};};
  w.plausible.init({autoCapturePageviews: false});
  load(${JSON.stringify(plausibleScript)});

  w.clarity = w.clarity || function(){(w.clarity.q=w.clarity.q||[]).push(arguments);};
  load('https://www.clarity.ms/tag/${analyticsTags.clarity}');

  if (process.env.NODE_ENV === 'production') {
    var gtmId = ${JSON.stringify(analyticsTags.gtm || '')};
    if (gtmId) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
      var gtmScript = d.createElement('script');
      gtmScript.async = true;
      gtmScript.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtmId);
      d.head.appendChild(gtmScript);
      var gtmNoscript = d.createElement('noscript');
      var gtmIframe = d.createElement('iframe');
      gtmIframe.src = 'https://www.googletagmanager.com/ns.html?id=' + encodeURIComponent(gtmId);
      gtmIframe.height = '0';
      gtmIframe.width = '0';
      gtmIframe.style.display = 'none';
      gtmIframe.style.visibility = 'hidden';
      gtmNoscript.appendChild(gtmIframe);
      d.body.insertBefore(gtmNoscript, d.body.firstChild);
    }
  }
})(window, document);`}
        </Script>
      </head>
      <body className="font-sans">
        <SiteEvents />
        {children}
      </body>
    </html>
  );
}
