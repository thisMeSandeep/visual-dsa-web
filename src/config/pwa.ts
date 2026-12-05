/**
 * Offline and installable (F-1108, docs/tech-stack.md §14). The service worker is built after
 * `next build` by `serwist build` (serwist.config.mjs) from src/sw/sw.ts, and precaches the whole
 * static export apart from share images and dev pages, so every page works offline once the
 * first visit has finished installing it.
 */
export const pwa = {
  /** Where the built service worker is served; serwist.config.mjs writes it to out/sw.js. */
  serviceWorkerUrl: '/sw.js',
  /** The pages it controls: the whole site. */
  scope: '/',
  /** Prefix for the worker's cache names, so they're easy to find in devtools. */
  cacheId: 'visual-dsa',
  /** Shown for a page that isn't precached and can't be fetched (offline, unknown URL). */
  offlineFallback: '/404.html',
  /**
   * A tab can stay open for days without a full page load, which is when browsers look for a new
   * worker on their own; it also checks this often.
   */
  updateCheckMs: 60 * 60 * 1000,
  /** The installed app's name under its icon: short, so a phone doesn't cut it off. */
  shortName: 'Visual DSA',
  /** Opens like an app, without the browser's address bar. */
  display: 'standalone',
  /** Manifest icons (public/icons/), drawn from the tab icon; maskable ones fill their square. */
  icons: [
    { src: '/icons/icon-192.png', size: 192, purpose: 'any' },
    { src: '/icons/icon-512.png', size: 512, purpose: 'any' },
    { src: '/icons/maskable-512.png', size: 512, purpose: 'maskable' },
  ],
} as const;
