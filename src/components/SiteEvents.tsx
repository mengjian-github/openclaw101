'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { setupLocale, trackEvent } from '@/lib/analytics';
import { prepareSetupView } from '@/lib/setup-analytics';

// Survives a root remount in this document, but not a real document navigation.
let activeSetupPath: string | null = null;

function navigationType(legacyFallback: boolean): string | undefined {
  try {
    const entry = window.performance?.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (entry?.type) return entry.type;
    if (legacyFallback) {
      const legacy = window.performance?.navigation?.type;
      if (legacy === 1) return 'reload';
      if (legacy === 0 || legacy === 2) return legacy === 0 ? 'navigate' : 'back_forward';
    }
  } catch {
    // Some browsers restrict access to performance entries.
  }
  return undefined;
}

function entranceProperties(navigation: string | undefined): Record<string, string | boolean> {
  if (navigation === 'reload') return {};

  const props: Record<string, string | boolean> = { entrance: true };
  if (document.referrer) {
    try {
      const referrer = new URL(document.referrer);
      if (referrer.hostname === window.location.hostname) return {};
      if (referrer.hostname && referrer.hostname.length <= 80) {
        props.referrer = referrer.hostname;
      }
    } catch {
      return {};
    }
  }

  const params = new URLSearchParams(window.location.search);
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = params.get(key);
    if (value && /^[a-z0-9][a-z0-9_.-]{0,39}$/i.test(value)) {
      props[key] = value;
    }
  }

  // Keep placement labels, never arbitrary creative text or tracking IDs.
  const placement = params.get('utm_content');
  if (placement && /^(?:hero|header|nav|footer|sidebar|banner|button|card|link|inline|cta)(?:[_-](?:top|bottom|left|right|primary|secondary|mobile|desktop))?$/i.test(placement)) {
    props.utm_content = placement;
  }
  return props;
}

export default function SiteEvents() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;

    const locale = setupLocale(pathname);
    const reportView = (restored = false) => {
      // React effect replays and same-path updates are not new visits.
      if (!restored && lastPath.current === pathname) return;
      const initialView = !restored && lastPath.current === null;
      lastPath.current = pathname;
      if (!restored && locale && activeSetupPath === pathname) return;
      activeSetupPath = locale ? pathname : null;

      // The document's navigation entry describes only the initial route.
      const navigation = initialView ? navigationType(!!locale) : 'navigate';
      if (locale && !prepareSetupView(locale, navigation)) return;
      trackEvent('page_view', initialView ? entranceProperties(navigation) : {});
    };

    const activate = () => reportView();
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) reportView(true);
    };
    if (locale) window.addEventListener('pageshow', onPageShow);
    if ('prerendering' in document && document.prerendering) {
      document.addEventListener('prerenderingchange', activate, { once: true });
    } else {
      reportView();
    }
    return () => {
      document.removeEventListener('prerenderingchange', activate);
      if (locale) window.removeEventListener('pageshow', onPageShow);
    };
  }, [pathname]);

  return null;
}
