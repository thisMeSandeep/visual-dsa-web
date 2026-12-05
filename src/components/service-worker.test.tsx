import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { config } from '@/config';

import { ServiceWorker } from './service-worker';

/** A stand-in for @serwist/window's Serwist that records what the component asks of it. */
const worker = vi.hoisted(() => {
  const listeners = new Map<string, () => void>();
  return {
    listeners,
    urls: [] as string[],
    register: vi.fn(async () => undefined),
    update: vi.fn(async () => undefined),
    messageSkipWaiting: vi.fn(),
    fire: (type: string) => listeners.get(type)?.(),
  };
});

vi.mock('@serwist/window', () => ({
  Serwist: class {
    constructor(url: string) {
      worker.urls.push(url);
    }
    addEventListener(type: string, listener: () => void) {
      worker.listeners.set(type, listener);
    }
    register = worker.register;
    update = worker.update;
    messageSkipWaiting = worker.messageSkipWaiting;
  },
}));

describe('ServiceWorker', () => {
  beforeEach(() => {
    worker.listeners.clear();
    worker.urls.length = 0;
    vi.clearAllMocks();
    vi.stubGlobal('navigator', { ...navigator, serviceWorker: {} });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('registers nothing outside a production build', () => {
    render(<ServiceWorker />);
    expect(worker.register).not.toHaveBeenCalled();
  });

  it('registers the worker and offers a reload once a new version waits', () => {
    vi.stubEnv('NODE_ENV', 'production');
    render(<ServiceWorker />);
    expect(worker.urls).toEqual([config.pwa.serviceWorkerUrl]);
    expect(worker.register).toHaveBeenCalledOnce();
    expect(screen.queryByRole('status')).toBeNull();

    act(() => worker.fire('waiting'));
    expect(screen.getByRole('status').textContent).toContain('A new version');

    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(worker.messageSkipWaiting).toHaveBeenCalledOnce();
    // It reloads when the new worker takes over, not before.
    expect(worker.listeners.has('controlling')).toBe(true);
  });

  it('keeps the new version waiting when the learner says later', () => {
    vi.stubEnv('NODE_ENV', 'production');
    render(<ServiceWorker />);
    act(() => worker.fire('waiting'));
    fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(screen.queryByRole('status')).toBeNull();
    expect(worker.messageSkipWaiting).not.toHaveBeenCalled();
  });
});
