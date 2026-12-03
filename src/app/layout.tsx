import type { Metadata } from 'next';

import { THEME_OPTIONS } from '@/components/theme-options';
import { ThemeSync } from '@/components/theme-sync';
import { TooltipProvider } from '@/components/tooltip';
import { config } from '@/config';
import { fontVariables } from '@/theme/fonts';
import { themeScript } from '@/theme/theme-script';

import './globals.css';

// Site navigation (Step 2.1) is added later.
export const metadata: Metadata = {
  title: config.site.title,
  description: config.site.description,
};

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
