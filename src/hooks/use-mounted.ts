import { useSyncExternalStore } from 'react';

const neverChanges = () => () => {};

/**
 * False during prerender and the hydration render, true after. Anything that shows saved data
 * (settings, progress) waits for it, so the browser's first render matches the prerendered HTML.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
}
