import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { applyTheme, DARK_QUERY, themeScript, type ThemeOptions } from './theme-script';

const OPTIONS: ThemeOptions = {
  storageKey: 'test.settings',
  themes: ['system', 'light', 'dark'],
  accents: ['cobalt', 'violet'],
  defaults: { theme: 'system', accent: 'cobalt' },
  darkQuery: DARK_QUERY,
  reducedMotionQuery: '(prefers-reduced-motion: reduce)',
};

const root = document.documentElement;
const save = (state: unknown) =>
  localStorage.setItem(OPTIONS.storageKey, JSON.stringify({ state, version: 2 }));
const systemPrefersDark = (dark: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: dark && query === DARK_QUERY }));

describe('applyTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    delete root.dataset.theme;
    delete root.dataset.accent;
    systemPrefersDark(false);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('resolves "system" from the browser preference', () => {
    systemPrefersDark(true);
    applyTheme(OPTIONS);
    expect(root.dataset).toMatchObject({ theme: 'dark', accent: 'cobalt' });
  });

  it('uses the saved theme and accent over the system preference', () => {
    systemPrefersDark(true);
    save({ theme: 'light', accent: 'violet' });
    applyTheme(OPTIONS);
    expect(root.dataset).toMatchObject({ theme: 'light', accent: 'violet' });
  });

  it('falls back to the defaults for a damaged or unknown save', () => {
    localStorage.setItem(OPTIONS.storageKey, '{not json');
    applyTheme(OPTIONS);
    expect(root.dataset).toMatchObject({ theme: 'light', accent: 'cobalt' });
    save({ theme: 'sepia', accent: 'lime' });
    applyTheme(OPTIONS);
    expect(root.dataset).toMatchObject({ theme: 'light', accent: 'cobalt' });
  });

  it('resolves reduced motion: forced on or off, or the browser preference', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduced-motion') }));
    applyTheme(OPTIONS, { theme: 'light', accent: 'cobalt' });
    expect(root.dataset.motion).toBe('reduce');
    applyTheme(OPTIONS, { theme: 'light', accent: 'cobalt', reducedMotion: 'off' });
    expect(root.dataset.motion).toBe('full');
    systemPrefersDark(false);
    applyTheme(OPTIONS, { theme: 'light', accent: 'cobalt', reducedMotion: 'on' });
    expect(root.dataset.motion).toBe('reduce');
  });

  it('applies a choice passed in, without reading storage', () => {
    save({ theme: 'light' });
    applyTheme(OPTIONS, { theme: 'dark', accent: 'violet' });
    expect(root.dataset).toMatchObject({ theme: 'dark', accent: 'violet' });
  });

  it('keeps going when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(() => applyTheme(OPTIONS)).not.toThrow();
    expect(root.dataset.theme).toBe('light');
  });

  it('works as the inline script: its source alone, with no module around it', () => {
    save({ theme: 'dark', accent: 'violet' });
    new Function(themeScript(OPTIONS))();
    expect(root.dataset).toMatchObject({ theme: 'dark', accent: 'violet' });
  });
});
