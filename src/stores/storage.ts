/**
 * Browser storage for Zustand `persist` (docs/tech-stack.md §9). The only module that touches
 * `localStorage` (and, once a feature needs it, IndexedDB).
 *
 * `localStorage` reads are synchronous, so a persisted store is hydrated the moment it's created
 * in the browser: the first client render already has the saved settings and progress.
 *
 * During the static build there is no browser, so the adapter is `undefined` and stores keep their
 * defaults. The check is on `window`, not `localStorage`: recent Node versions define a
 * `localStorage` global of their own that isn't the browser's.
 */
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

function browserLocalStorage(): StateStorage {
  if (typeof window === 'undefined') throw new Error('No browser storage during prerender');
  return window.localStorage;
}

/** `localStorage` as `persist` storage, or `undefined` where there is no browser. */
export const localJSONStorage = createJSONStorage(browserLocalStorage);
