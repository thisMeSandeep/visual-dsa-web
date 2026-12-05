import { config } from '@/config';

/** What Umami's tracker sends: a page view has no `name`, an event has one. */
export type AnalyticsPayload = Record<string, unknown> & { url?: unknown; referrer?: unknown };

/** Umami's `data-before-send` hook: return the payload to send, or null to drop it. */
export type BeforeSend = (type: string, payload: AnalyticsPayload) => AnalyticsPayload | null;

/**
 * `url` without the page-state parameters (config.analytics.pageStateParams). Absolute URLs and
 * paths on this site (`/topic/stack/learn?step=3`) are cleaned and keep their form; anything
 * else, such as another site's address or an empty referrer, is returned unchanged.
 */
export function withoutPageState(url: string, origin: string): string {
  const isPath = url.startsWith('/');
  if (!isPath && !url.startsWith(`${origin}/`) && url !== origin) return url;
  const parsed = new URL(url, origin);
  for (const param of config.analytics.pageStateParams) parsed.searchParams.delete(param);
  return isPath ? `${parsed.pathname}${parsed.search}${parsed.hash}` : parsed.toString();
}

/**
 * A `data-before-send` hook for this site. It strips the page-state parameters from every
 * payload's `url` and `referrer`, and drops a page view whose cleaned URL is the one just
 * counted: stepping through a lesson changes only `?step=`, so the lesson counts once. Events
 * always go through.
 */
export function createBeforeSend(origin: string): BeforeSend {
  let lastPageView: string | undefined;
  return (_type, payload) => {
    if (!payload) return payload;
    const cleaned: AnalyticsPayload = { ...payload };
    if (typeof payload.url === 'string') cleaned.url = withoutPageState(payload.url, origin);
    if (typeof payload.referrer === 'string') {
      cleaned.referrer = withoutPageState(payload.referrer, origin);
    }
    const isPageView = payload.name === undefined;
    if (isPageView && typeof cleaned.url === 'string') {
      if (cleaned.url === lastPageView) return null;
      lastPageView = cleaned.url;
    }
    return cleaned;
  };
}
