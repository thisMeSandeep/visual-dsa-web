import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** A fresh copy of the module: it opens storage once and remembers the result. */
const freshStorage = async () => {
  vi.resetModules();
  return import('./storage');
};

describe('browser storage', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('saves to localStorage when it works', async () => {
    const storage = await freshStorage();
    storage.localJSONStorage!.setItem('key', { state: { a: 1 }, version: 1 });
    expect(window.localStorage.getItem('key')).toContain('"a":1');
    expect(storage.getStorageStatus()).toBe('saving');
  });

  it('keeps working in memory when site data is blocked', async () => {
    const blocked = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    });
    const storage = await freshStorage();
    storage.localJSONStorage!.setItem('key', { state: { a: 2 }, version: 1 });
    expect(storage.localJSONStorage!.getItem('key')).toEqual({ state: { a: 2 }, version: 1 });
    expect(storage.getStorageStatus()).toBe('unavailable');
    blocked.mockRestore();
  });

  it('keeps the latest value in memory, and says so, when storage is full', async () => {
    const storage = await freshStorage();
    const adapter = storage.localJSONStorage!;
    adapter.getItem('open'); // opens storage while writes still work
    const listener = vi.fn();
    storage.subscribeStorageStatus(listener);
    const quota = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    adapter.setItem('key', { state: { a: 3 }, version: 1 });
    expect(adapter.getItem('key')).toEqual({ state: { a: 3 }, version: 1 });
    expect(storage.getStorageStatus()).toBe('full');
    expect(listener).toHaveBeenCalledOnce();
    quota.mockRestore();
    adapter.setItem('key', { state: { a: 4 }, version: 1 });
    expect(storage.getStorageStatus()).toBe('saving');
  });

  it('asks for persistent storage only when not already granted', async () => {
    const storage = await freshStorage();
    const persist = vi.fn(async () => true);
    vi.stubGlobal('navigator', { storage: { persisted: async () => false, persist } });
    await storage.requestPersistentStorage();
    expect(persist).toHaveBeenCalledOnce();
    vi.stubGlobal('navigator', { storage: { persisted: async () => true, persist } });
    await storage.requestPersistentStorage();
    expect(persist).toHaveBeenCalledOnce();
  });
});
