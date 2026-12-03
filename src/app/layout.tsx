import type { Metadata, Viewport } from 'next';

import { THEME_OPTIONS } from '@/components/theme-options';
import { ThemeSync } from '@/components/theme-sync';
import { TooltipProvider } from '@/components/tooltip';
import { config } from '@/config';
import { fontVariables } from '@/theme/fonts';
import { themeScript } from '@/theme/theme-script';

import './globals.css';

export const metadata: Metadata = {
  title: { default: config.site.title, template: config.site.titleTemplate },
  description: config.site.description,
};

// cover: the page runs under a notched phone's rounded corners, and env(safe-area-inset-*) keeps
// the players' bottom controls clear of the home indicator.
export const viewport: Viewport = { viewportFit: 'cover' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // The inline script sets data-theme and data-accent before React hydrates, so the server's
    // <html> and the browser's differ on purpose.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Runs before first paint, so a dark-mode reload never flashes the light theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript(THEME_OPTIONS) }} />
      </head>
      <body>
        <ThemeSync />
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
