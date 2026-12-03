import type { Metadata } from 'next';
import './globals.css';

// Fonts (Step 1.2), the theme script (Step 1.1) and site navigation (Step 2.1) are added later.
export const metadata: Metadata = {
  title: 'Visual DSA',
  description: 'Data structures and algorithms, step by step.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
