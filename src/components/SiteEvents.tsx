'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';

function entranceProperties(): Record<string, string | boolean> {
  const navigation = window.performance?.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'reload') return {};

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

    const reportView = () => {
      // React effect replays and same-path updates are not new visits.
      if (lastPath.current === pathname) return;
      const initialView = lastPath.current === null;
      lastPath.current = pathname;
      trackEvent('page_view', initialView ? entranceProperties() : {});
    };

    if ('prerendering' in document && document.prerendering) {
      document.addEventListener('prerenderingchange', reportView, { once: true });
      return () => document.removeEventListener('prerenderingchange', reportView);
    }

    reportView();
  }, [pathname]);

  return null;
}
