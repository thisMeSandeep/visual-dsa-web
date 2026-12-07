import type { Metadata, Viewport } from 'next';

import { Analytics } from '@/components/analytics';
import { NavigationTracker } from '@/components/back-link';
import { THEME_OPTIONS } from '@/components/theme-options';
import { ServiceWorker } from '@/components/service-worker';
import { ThemeSync } from '@/components/theme-sync';
import { TooltipProvider } from '@/components/tooltip';
import { siteMetadata } from '@/content/seo';
import { fontVariables } from '@/theme/fonts';
import { themeScript } from '@/theme/theme-script';
import { colorValue } from '@/theme/token-values';

import './globals.css';

// The site-wide defaults; each page adds its own title, description, canonical URL and share card.
export const metadata: Metadata = siteMetadata;

// cover: the page runs under a notched phone's rounded corners, and env(safe-area-inset-*) keeps
// the players' bottom controls clear of the home indicator. themeColor tints the browser's bar
// (and an installed app's title bar) to the page background, following the system theme.
export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: colorValue('background', 'light') },
    { media: '(prefers-color-scheme: dark)', color: colorValue('background', 'dark') },
  ],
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
        <NavigationTracker />
        <TooltipProvider>{children}</TooltipProvider>
        <ServiceWorker />
        <Analytics />
      </body>
    </html>
  );
}
