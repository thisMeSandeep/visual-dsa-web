'use client';

import Script from 'next/script';
import { useEffect } from 'react';

import { config } from '@/config';
import { createBeforeSend } from '@/utils/analytics';

const { analytics, site } = config;

/** Off unless the build was given both the script URL and the website ID (config/analytics.ts). */
export const analyticsEnabled = Boolean(analytics.scriptSrc && analytics.websiteId);

/**
 * Umami's tracker (docs/umami.md). Loads after the page is interactive, reports only on the
 * site's own domain (`data-domains`), and sends every payload through this site's filter first,
 * so lesson steps don't count as page views (utils/analytics.ts). Renders nothing when analytics
 * is off.
 */
export function Analytics() {
  useEffect(() => {
    if (!analyticsEnabled) return;
    const slot = window as unknown as Record<string, unknown>;
    // Umami looks the hook up by name each time it sends, so registering it here, while the
    // script is still downloading, is in time for the first page view.
    slot[analytics.beforeSendName] = createBeforeSend(window.location.origin);
    return () => {
      delete slot[analytics.beforeSendName];
    };
  }, []);

  if (!analyticsEnabled) return null;

  return (
    <Script
      src={analytics.scriptSrc}
      strategy="afterInteractive"
      data-website-id={analytics.websiteId}
      data-domains={new URL(site.url).hostname}
      data-before-send={analytics.beforeSendName}
    />
  );
}
