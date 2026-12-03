import { describe, it, expect, beforeEach, vi } from 'vitest';

import { config } from '@/config';

import { DEFAULT_SETTINGS, parseSettings, useSettings, type SettingsState } from './settings';

const KEY = config.storage.keys.settings;
const saved = () => JSON.parse(localStorage.getItem(KEY) ?? 'null');

/** Loads the settings module fresh, as on a page load, with `stored` already in the browser. */
async function launchWith(stored: unknown): Promise<SettingsState> {
  localStorage.setItem(KEY, JSON.stringify(stored));
  vi.resetModules();
  const fresh = await import('./settings');
  return fresh.useSettings.getState();
}

describe('settings store', () => {
  beforeEach(() => {
    localStorage.clear();
    useSettings.setState(DEFAULT_SETTINGS);
  });

  it('starts with the defaults from config', () => {
    expect(useSettings.getState()).toMatchObject({
      theme: 'system',
      codeLanguage: config.app.defaultCodeLanguage,
      defaultSpeed: config.player.defaultSpeed,
      reducedMotion: 'system',
    });
  });

  it('saves every change, with the schema version', async () => {
    const {
      setTheme,
      setAccent,
      setCodeLanguage,
      setDefaultSpeed,
      setShowScrubber,
      setCodePanelOpen,
      setReducedMotion,
    } = useSettings.getState();
    setTheme('dark');
    setAccent('plum');
    setCodeLanguage('javascript');
    setDefaultSpeed(2);
    setShowScrubber(false);
    setCodePanelOpen(true);
    setReducedMotion('on');
    await Promise.resolve();

    expect(saved()).toEqual({
      state: {
        theme: 'dark',
        accent: 'plum',
        codeLanguage: 'javascript',
        defaultSpeed: 2,
        showScrubber: false,
        codePanelOpen: true,
        reducedMotion: 'on',
      },
      version: config.storage.versions.settings,
    });
  });

  it('loads saved settings on launch', async () => {
    const state = await launchWith({
      state: { ...DEFAULT_SETTINGS, theme: 'dark', defaultSpeed: 0.5 },
      version: config.storage.versions.settings,
    });
    expect(state).toMatchObject({ theme: 'dark', defaultSpeed: 0.5 });
  });

  it('falls back to the default for anything invalid, keeping the rest', async () => {
    const state = await launchWith({
      state: {
        theme: 'sepia',
        accent: 'lime',
        codeLanguage: 'javascript',
        defaultSpeed: 3,
      },
      version: config.storage.versions.settings,
    });
    expect(state).toMatchObject({
      theme: 'system',
      accent: 'cobalt',
      codeLanguage: 'javascript',
      defaultSpeed: config.player.defaultSpeed,
      reducedMotion: 'system',
    });
  });

  it('reads a save from an older version', async () => {
    const state = await launchWith({ state: { theme: 'light' }, version: 0 });
    expect(state).toMatchObject({ theme: 'light', codeLanguage: config.app.defaultCodeLanguage });
  });

  it('drops haptics from a version 1 save and keeps the rest', async () => {
    const state = await launchWith({
      state: { ...DEFAULT_SETTINGS, theme: 'dark', haptics: false },
      version: 1,
    });
    expect(state).toMatchObject({ theme: 'dark' });
    expect(state).not.toHaveProperty('haptics');
  });
});

describe('parseSettings', () => {
  it('gives the defaults for nothing or garbage', () => {
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('corrupt')).toEqual(DEFAULT_SETTINGS);
  });
});
