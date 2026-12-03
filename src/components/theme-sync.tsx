'use client';

import { useEffect } from 'react';

import { useSettings } from '@/stores/settings';
import { applyTheme } from '@/theme/theme-script';

import { THEME_OPTIONS } from './theme-options';

/**
 * Keeps <html data-theme data-accent data-motion> in step with the settings store after the inline
 * script's first run: when the learner changes a setting, and, for anything on "system", when the
 * system preference changes while the page is open. Renders nothing.
 */
export function ThemeSync() {
  const theme = useSettings((state) => state.theme);
  const accent = useSettings((state) => state.accent);
  const reducedMotion = useSettings((state) => state.reducedMotion);

  useEffect(() => {
    const apply = () => applyTheme(THEME_OPTIONS, { theme, accent, reducedMotion });
    apply();
    const queries = [THEME_OPTIONS.darkQuery, THEME_OPTIONS.reducedMotionQuery].map((query) =>
      window.matchMedia(query),
    );
    queries.forEach((media) => media.addEventListener('change', apply));
    return () => queries.forEach((media) => media.removeEventListener('change', apply));
  }, [theme, accent, reducedMotion]);

  return null;
}
