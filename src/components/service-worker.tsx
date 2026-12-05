'use client';

import { Serwist } from '@serwist/window';
import { useEffect, useRef, useState } from 'react';

import { config } from '@/config';

import { Button } from './button';

const { pwa } = config;

/**
 * Registers the service worker (F-1108) in production builds, and offers a reload when a new
 * version is ready. The new worker waits until the learner says yes, so a lesson never changes
 * under them mid-step; "Later" leaves it waiting for the next visit.
 */
export function ServiceWorker() {
  const serwist = useRef<Serwist | null>(null);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    // next dev serves no sw.js, and a worker there would cache files that change on every save.
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const sw = new Serwist(pwa.serviceWorkerUrl, { scope: pwa.scope, type: 'classic' });
    serwist.current = sw;
    sw.addEventListener('waiting', () => setWaiting(true));
    // Registration fails where workers are blocked (some private modes, browser policy): the site
    // then simply has no offline mode, which is no reason to throw on every page.
    sw.register().catch(() => undefined);
    const check = window.setInterval(() => sw.update().catch(() => undefined), pwa.updateCheckMs);
    return () => window.clearInterval(check);
  }, []);

  if (!waiting) return null;

  const reload = () => {
    const sw = serwist.current;
    if (!sw) return;
    // Reload once the new worker has taken over, so the page and its files come from one build.
    sw.addEventListener('controlling', () => window.location.reload());
    sw.messageSkipWaiting();
  };

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-safe-bottom z-40 mx-auto flex max-w-dialog flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border-hairline border-line-strong bg-surface-raised px-4 py-3 text-ink"
    >
      <p className="text-body-sm">A new version of {config.site.name} is ready.</p>
      <div className="flex gap-2">
        <Button
          label="Later"
          variant="secondary"
          size="compact"
          onClick={() => setWaiting(false)}
        />
        <Button label="Reload" size="compact" onClick={reload} />
      </div>
    </div>
  );
}
