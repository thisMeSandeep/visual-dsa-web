/**
 * Puts the theme, accent and motion preference on <html> (docs/tech-stack.md §4.3): `data-theme` is always the
 * resolved theme, "light" or "dark", with "system" resolved from prefers-color-scheme;
 * `data-accent` is the accent's name; `data-motion` is "reduce" or "full", with "system" resolved from
 * prefers-reduced-motion. tokens.css keys colours and motion off these attributes.
 *
 * Two callers, one function:
 * - The root layout inlines it in <head> as a string (`themeScript`), so it runs before first
 *   paint with no `choice`: it reads the saved settings from localStorage. A dark-mode reload
 *   never flashes cream.
 * - ThemeSync calls it with the settings store's `choice` whenever the learner changes theme or
 *   accent, and when the system theme changes.
 *
 * Because it's sent as source text, it must stay self-contained: no imports, no helpers outside
 * the function, nothing captured from the module. It never throws: with storage blocked or a
 * damaged save, the defaults apply.
 */

export type ThemeOptions = {
  /** localStorage key of the persisted settings store (config.storage.keys.settings). */
  storageKey: string;
  themes: readonly string[];
  accents: readonly string[];
  defaults: { theme: string; accent: string };
  /** The media query for the system's dark preference (DARK_QUERY). */
  darkQuery: string;
  /** The media query for the system's reduced-motion preference (REDUCED_MOTION_QUERY). */
  reducedMotionQuery: string;
};

/** `reducedMotion`: 'system', 'on' or 'off' (config.settings.reducedMotion). */
export type ThemeSelection = { theme: string; accent: string; reducedMotion?: string };

export const DARK_QUERY = '(prefers-color-scheme: dark)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function applyTheme(options: ThemeOptions, choice?: ThemeSelection): void {
  try {
    let saved: Partial<ThemeSelection> = choice ?? {};
    if (!choice) {
      try {
        const raw = window.localStorage.getItem(options.storageKey);
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed.state === 'object' && parsed.state) saved = parsed.state;
      } catch {
        // Storage blocked or a damaged save: keep the defaults.
      }
    }
    const theme =
      typeof saved.theme === 'string' && options.themes.includes(saved.theme)
        ? saved.theme
        : options.defaults.theme;
    const accent =
      typeof saved.accent === 'string' && options.accents.includes(saved.accent)
        ? saved.accent
        : options.defaults.accent;
    const dark =
      theme === 'dark' || (theme === 'system' && window.matchMedia(options.darkQuery).matches);

    const root = document.documentElement;
    const reduce =
      saved.reducedMotion === 'on' ||
      (saved.reducedMotion !== 'off' && window.matchMedia(options.reducedMotionQuery).matches);

    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.accent = accent;
    root.dataset.motion = reduce ? 'reduce' : 'full';

    // The browser's own UI (mobile address bar) takes the page background. Before the stylesheet
    // has loaded (the first, inline run) the value is empty, and ThemeSync fills it in later.
    const background = getComputedStyle(root).getPropertyValue('--color-background').trim();
    if (background) {
      let meta = document.querySelector('meta[name="theme-color"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'theme-color');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', background);
    }
  } catch {
    // Never break the page over a theme: tokens.css falls back to the light theme.
  }
}

/** The inline <head> script: `applyTheme` as source, called with these options. */
export function themeScript(options: ThemeOptions): string {
  return `(${applyTheme.toString()})(${JSON.stringify(options)})`;
}
