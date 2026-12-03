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
 *
 * Storage can fail in the browser too. Blocked site data makes `localStorage` throw on access, and
 * a full quota makes writes throw. Either way the site keeps working from memory for this tab, and
 * `getStorageStatus` says why nothing is being saved, for Settings to explain.
 */
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/**
 * - `saving`: everything is saved in this browser.
 * - `unavailable`: the browser refuses storage (site data blocked); nothing outlives the tab.
 * - `full`: storage is full, so the latest changes live only in this tab.
 */
export type StorageStatus = 'saving' | 'unavailable' | 'full';

let status: StorageStatus = 'saving';
const listeners = new Set<() => void>();

function setStatus(next: StorageStatus) {
  if (status === next) return;
  status = next;
  listeners.forEach((listener) => listener());
}

export const getStorageStatus = (): StorageStatus => status;

export function subscribeStorageStatus(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** What's kept when the browser won't take it: this tab's copy. */
const memory = new Map<string, string>();

const memoryStorage: StateStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => void memory.set(key, value),
  removeItem: (key) => void memory.delete(key),
};

const PROBE_KEY = 'visual-dsa.probe';

/** localStorage when it works (checked once with a write), otherwise memory. */
function openLocalStorage(): StateStorage {
  try {
    const local = window.localStorage;
    local.setItem(PROBE_KEY, PROBE_KEY);
    local.removeItem(PROBE_KEY);
    return {
      getItem: (key) => memory.get(key) ?? local.getItem(key),
      setItem: (key, value) => {
        try {
          local.setItem(key, value);
          memory.delete(key);
          setStatus('saving');
        } catch {
          memory.set(key, value);
          setStatus('full');
        }
      },
      removeItem: (key) => {
        memory.delete(key);
        local.removeItem(key);
      },
    };
  } catch {
    setStatus('unavailable');
    return memoryStorage;
  }
}

let opened: StateStorage | null = null;

function browserLocalStorage(): StateStorage {
  if (typeof window === 'undefined') throw new Error('No browser storage during prerender');
  opened ??= openLocalStorage();
  return opened;
}

/** `localStorage` as `persist` storage, or `undefined` where there is no browser. */
export const localJSONStorage = createJSONStorage(browserLocalStorage);

/**
 * Asks the browser not to evict the site's data under storage pressure. Some browsers grant it
 * silently, some ask, some ignore it; none of that needs handling, so this never throws.
 */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (!navigator.storage?.persist || (await navigator.storage.persisted())) return;
    await navigator.storage.persist();
  } catch {
    // Unsupported or refused: the data is still saved, just not protected from eviction.
  }
}
