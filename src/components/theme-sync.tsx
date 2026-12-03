'use client';

import { useEffect } from 'react';

import { useSettings } from '@/stores/settings';
import { applyTheme } from '@/theme/theme-script';

import { THEME_OPTIONS } from './theme-options';

/**
 * Keeps <html data-theme data-accent> in step with the settings store after the inline script's
 * first run: when the learner changes theme or accent, and, on "system", when the system theme
 * changes while the page is open. Renders nothing.
 */
export function ThemeSync() {
  const theme = useSettings((state) => state.theme);
  const accent = useSettings((state) => state.accent);

  useEffect(() => {
    const apply = () => applyTheme(THEME_OPTIONS, { theme, accent });
    apply();
    if (theme !== 'system') return;
    const media = window.matchMedia(THEME_OPTIONS.darkQuery);
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme, accent]);

  return null;
}
