/**
 * Visitor analytics: self-hosted Umami at stats.visualdsa.site (docs/umami.md). The script URL
 * and website ID are build settings, passed by .github/workflows/deploy.yml from the GitHub
 * environment's variables. With either missing (`bun run dev`, e2e tests, forks) the site adds no
 * script, so only the real site is ever counted.
 */
export const analytics = {
  /** The tracker script, e.g. https://stats.visualdsa.site/script.js. */
  scriptSrc: process.env.NEXT_PUBLIC_ANALYTICS_SRC ?? '',
  /** This site's website ID in Umami (Settings → Websites). */
  websiteId: process.env.NEXT_PUBLIC_ANALYTICS_ID ?? '',
  /**
   * The window function Umami calls before sending anything (its `data-before-send`). It drops
   * the page-state parameters below, so a lesson counts once rather than once per step.
   */
  beforeSendName: 'visualDsaAnalyticsBeforeSend',
  /**
   * Query parameters that move within one page: a lesson writes `?step=` on every step, and a
   * shared link may carry `?chapter=`. Umami would count each change as a new page view. Other
   * parameters, such as `utm_source` on shared links, are kept.
   */
  pageStateParams: ['chapter', 'step'],
} as const;
