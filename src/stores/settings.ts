/**
 * Settings (F-1101–F-1104, F-1107), saved in the browser's localStorage (docs/tech-stack.md §9).
 * Saved values are checked when they're read back: a missing or invalid value falls back to its
 * default, so an old or damaged save never breaks the app. Choices and defaults are in
 * config/settings.ts.
 */
import { z } from 'zod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  config,
  type AccentChoice,
  type CodeLanguage,
  type ReducedMotionChoice,
  type ThemeChoice,
} from '@/config';

import { localJSONStorage } from './storage';

export type { AccentChoice, ReducedMotionChoice, ThemeChoice };

export type SettingsValues = {
  theme: ThemeChoice;
  accent: AccentChoice;
  /** The language the code panel opens in. Switching language in the panel changes it too. */
  codeLanguage: CodeLanguage;
  /** The speed lessons start at. Changing speed in a lesson changes it too. */
  defaultSpeed: number;
  /** The lesson's scrubber (progress bar). Hiding it gives the canvas more room. */
  showScrubber: boolean;
  /** The lesson's code panel is showing (the code button and K toggle it). */
  codePanelOpen: boolean;
  reducedMotion: ReducedMotionChoice;
};

export const DEFAULT_SETTINGS: SettingsValues = {
  ...config.settings.defaults,
  codeLanguage: config.app.defaultCodeLanguage,
  defaultSpeed: config.player.defaultSpeed,
  codePanelOpen: config.code.panelOpenByDefault,
};

const isOfferedSpeed = (speed: number) =>
  (config.player.speeds as readonly number[]).includes(speed);

const SettingsSchema = z
  .object({
    theme: z.enum(config.settings.themes).catch(DEFAULT_SETTINGS.theme),
    accent: z.enum(config.settings.accents).catch(DEFAULT_SETTINGS.accent),
    codeLanguage: z.enum(config.app.codeLanguages).catch(DEFAULT_SETTINGS.codeLanguage),
    defaultSpeed: z.number().refine(isOfferedSpeed).catch(DEFAULT_SETTINGS.defaultSpeed),
    showScrubber: z.boolean().catch(DEFAULT_SETTINGS.showScrubber),
    codePanelOpen: z.boolean().catch(DEFAULT_SETTINGS.codePanelOpen),
    reducedMotion: z.enum(config.settings.reducedMotion).catch(DEFAULT_SETTINGS.reducedMotion),
  })
  .catch(DEFAULT_SETTINGS);

/** Saved settings as the app can use them: every field valid, defaults where needed. */
export function parseSettings(saved: unknown): SettingsValues {
  return SettingsSchema.parse(saved ?? {});
}

export type SettingsState = SettingsValues & {
  setTheme: (theme: ThemeChoice) => void;
  setAccent: (accent: AccentChoice) => void;
  setCodeLanguage: (language: CodeLanguage) => void;
  setDefaultSpeed: (speed: number) => void;
  setShowScrubber: (show: boolean) => void;
  setCodePanelOpen: (open: boolean) => void;
  setReducedMotion: (choice: ReducedMotionChoice) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setTheme: (theme) => set({ theme }),
      setAccent: (accent) => set({ accent }),
      setCodeLanguage: (codeLanguage) => set({ codeLanguage }),
      setDefaultSpeed: (defaultSpeed) => set({ defaultSpeed }),
      setShowScrubber: (showScrubber) => set({ showScrubber }),
      setCodePanelOpen: (codePanelOpen) => set({ codePanelOpen }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
    }),
    {
      name: config.storage.keys.settings,
      version: config.storage.versions.settings,
      storage: localJSONStorage,
      partialize: ({
        theme,
        accent,
        codeLanguage,
        defaultSpeed,
        showScrubber,
        codePanelOpen,
        reducedMotion,
      }) => ({
        theme,
        accent,
        codeLanguage,
        defaultSpeed,
        showScrubber,
        codePanelOpen,
        reducedMotion,
      }),
      // Version 1 (the mobile app's shape) had `haptics`. The schema strips unknown fields, so
      // parsing an older save drops it and keeps everything else.
      migrate: (saved) => parseSettings(saved),
      merge: (saved, current) => ({ ...current, ...parseSettings(saved) }),
    },
  ),
);
