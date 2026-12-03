import type { Metadata } from 'next';
import { config } from '@/config';

import './globals.css';

// Fonts (Step 1.2), the theme script (Step 1.1) and site navigation (Step 2.1) are added later.
export const metadata: Metadata = {
  title: config.site.title,
  description: config.site.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
