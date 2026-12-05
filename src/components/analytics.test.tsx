import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const HOOK = 'visualDsaAnalyticsBeforeSend';
const SRC = 'https://stats.visualdsa.site/script.js';
const ID = '94db1cb1-74f4-4a40-ad6c-962362670409';

/** The component with a fresh config, read from the environment variables set for this test. */
async function loadAnalytics(env: Record<string, string> = {}) {
  vi.resetModules();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  return (await import('./analytics')).Analytics;
}

const hook = () => (window as unknown as Record<string, unknown>)[HOOK];
const tracker = () => document.querySelector(`script[src="${SRC}"]`);

describe('Analytics', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    document.querySelectorAll('script[src]').forEach((script) => script.remove());
  });

  it('adds nothing when the build has no analytics settings', async () => {
    const Analytics = await loadAnalytics();
    const { container } = render(<Analytics />);
    expect(container.innerHTML).toBe('');
    expect(tracker()).toBeNull();
    expect(hook()).toBeUndefined();
  });

  it('adds nothing with only one of the two settings', async () => {
    const Analytics = await loadAnalytics({ NEXT_PUBLIC_ANALYTICS_SRC: SRC });
    render(<Analytics />);
    expect(hook()).toBeUndefined();
    expect(tracker()).toBeNull();
  });

  it("loads Umami's tracker for this domain, with the filter registered", async () => {
    const Analytics = await loadAnalytics({
      NEXT_PUBLIC_ANALYTICS_SRC: SRC,
      NEXT_PUBLIC_ANALYTICS_ID: ID,
    });
    const { unmount } = render(<Analytics />);

    await vi.waitFor(() => expect(tracker()).not.toBeNull());
    const script = tracker();
    expect(script?.getAttribute('data-website-id')).toBe(ID);
    expect(script?.getAttribute('data-domains')).toBe('visualdsa.site');
    expect(script?.getAttribute('data-before-send')).toBe(HOOK);
    expect(hook()).toBeTypeOf('function');

    unmount();
    expect(hook()).toBeUndefined();
  });
});
