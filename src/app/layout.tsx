import type { Metadata } from 'next';

import { THEME_OPTIONS } from '@/components/theme-options';
import { ThemeSync } from '@/components/theme-sync';
import { config } from '@/config';
import { themeScript } from '@/theme/theme-script';

import './globals.css';

// Fonts (Step 1.2) and site navigation (Step 2.1) are added later.
export const metadata: Metadata = {
  title: config.site.title,
  description: config.site.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // The inline script sets data-theme and data-accent before React hydrates, so the server's
    // <html> and the browser's differ on purpose.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Runs before first paint, so a dark-mode reload never flashes the light theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript(THEME_OPTIONS) }} />
      </head>
      <body>
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
