import { useSyncExternalStore } from 'react';

import { useSettings } from '@/stores/settings';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const systemPrefersReduced = () => window.matchMedia(QUERY).matches;
/** During prerender there's no browser setting; motion is allowed until the client knows. */
const noBrowser = () => false;

/**
 * Whether to reduce motion (F-1104): the browser's `prefers-reduced-motion`, unless the learner
 * forced it on or off in Settings. Follows changes to the system setting while the page is open.
 */
export function useReducedMotion(): boolean {
  const system = useSyncExternalStore(subscribe, systemPrefersReduced, noBrowser);
  const choice = useSettings((state) => state.reducedMotion);
  return choice === 'system' ? system : choice === 'on';
}
