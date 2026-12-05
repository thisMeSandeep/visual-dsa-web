/// <reference lib="esnext" />
/// <reference lib="webworker" />
/**
 * The service worker (F-1108). `serwist build` bundles this file to out/sw.js after `next build`
 * and replaces `self.__SW_MANIFEST` with every file of the export it precaches (serwist.config.mjs).
 *
 * - Precached files are served from the cache first, so every page, script, font and RSC payload
 *   works offline. They're consistent with each other: a page and the hashed chunks it loads come
 *   from the same build.
 * - A new deploy installs a new worker, which downloads only what changed, then waits. The page
 *   offers to reload (components/service-worker.tsx) and sends SKIP_WAITING when the learner says
 *   yes, so a lesson is never swapped out mid-step.
 * - Query strings (?chapter=…, Next's ?_rsc=…) are ignored when matching: the export has one file
 *   per page, and the page reads its query in the browser.
 * - A page that isn't precached and can't be fetched gets the 404 page instead of the browser's
 *   offline error.
 */
import { NetworkOnly, Serwist, type PrecacheEntry, type SerwistGlobalConfig } from 'serwist';

import { pwa } from '../config/pwa';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const isPage = ({ request }: { request: Request }) => request.destination === 'document';

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: {
    cleanupOutdatedCaches: true,
    ignoreURLParametersMatching: [/.*/],
  },
  cacheId: pwa.cacheId,
  skipWaiting: false,
  // The first worker takes over the open tab at once, so the first visit is already offline-ready.
  clientsClaim: true,
  runtimeCaching: [{ matcher: isPage, handler: new NetworkOnly() }],
  fallbacks: { entries: [{ url: pwa.offlineFallback, matcher: isPage }] },
});

serwist.addEventListeners();
