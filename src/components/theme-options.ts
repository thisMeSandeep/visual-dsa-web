import { config } from '@/config';
import { DARK_QUERY, REDUCED_MOTION_QUERY, type ThemeOptions } from '@/theme/theme-script';

/** What the theme script needs to know, from config. Shared by the root layout and ThemeSync. */
export const THEME_OPTIONS: ThemeOptions = {
  storageKey: config.storage.keys.settings,
  themes: config.settings.themes,
  accents: config.settings.accents,
  defaults: config.settings.defaults,
  darkQuery: DARK_QUERY,
  reducedMotionQuery: REDUCED_MOTION_QUERY,
};
