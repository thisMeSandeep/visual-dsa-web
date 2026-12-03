/** Learner settings (F-1101–F-1104, F-1107): the choices offered and the defaults. */
export const settings = {
  /** Theme choices. 'system' follows the browser's light or dark preference. */
  themes: ['system', 'light', 'dark'],
  /**
   * Accent colours for actions (buttons, tabs, links). Each one needs its palette in
   * src/theme/tokens.css (`data-accent`).
   */
  accents: ['cobalt', 'violet', 'plum', 'ocean', 'graphite'],
  /** Reduced motion: follow the browser's setting, or force it on or off. */
  reducedMotion: ['system', 'on', 'off'],
  /** What a first visit starts with. The code language and speed come from app.ts and player.ts. */
  defaults: {
    theme: 'system',
    accent: 'cobalt',
    /** The lesson's scrubber (progress bar). */
    showScrubber: true,
    reducedMotion: 'system',
  },
} as const;

export type ThemeChoice = (typeof settings.themes)[number];
export type AccentChoice = (typeof settings.accents)[number];
export type ReducedMotionChoice = (typeof settings.reducedMotion)[number];
