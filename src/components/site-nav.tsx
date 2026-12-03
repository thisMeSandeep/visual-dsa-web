'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { config } from '@/config';

type Section = { href: string; label: string; matches: (path: string) => boolean };

/** The three sections. A topic's quiz counts as Practice; the rest of a topic as Learn. */
const SECTIONS: readonly Section[] = [
  {
    href: '/',
    label: 'Learn',
    matches: (path) => path === '/' || (path.startsWith('/topic/') && !path.endsWith('/practice')),
  },
  {
    href: '/practice',
    label: 'Practice',
    matches: (path) =>
      path === '/practice' || path === '/revise' || /^\/topic\/[^/]+\/practice$/.test(path),
  },
  {
    href: '/settings',
    label: 'Settings',
    matches: (path) => path === '/settings',
  },
];

/** The site's mark: three bars rising left to right, a sorted array at a glance. */
export function SiteMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={`size-5 text-primary ${className}`}>
      <rect x="2" y="11" width="4" height="7" rx="1" fill="currentColor" opacity="0.45" />
      <rect x="8" y="7" width="4" height="11" rx="1" fill="currentColor" opacity="0.7" />
      <rect x="14" y="2" width="4" height="16" rx="1" fill="currentColor" />
    </svg>
  );
}

/**
 * The site's top bar, at every width: the name on the left, the three sections as plain links on
 * the right, the current one underlined. On a phone the name shrinks to the mark.
 */
export function SiteNav() {
  const pathname = usePathname();
  const current = SECTIONS.find((section) => section.matches(pathname));

  return (
    <header className="sticky top-0 z-30 border-b-hairline border-line bg-background">
      <nav
        aria-label="Main"
        className="mx-auto flex h-top-bar max-w-content items-center justify-between gap-6 px-4 sm:px-6"
      >
        <Link
          href="/"
          className="flex min-h-touch items-center gap-2.5 rounded-sm text-body font-bold tracking-tight"
        >
          <SiteMark />
          <span className="max-sm:sr-only">{config.site.name}</span>
        </Link>
        <ul className="flex h-full items-stretch">
          {SECTIONS.map((section) => (
            <li key={section.href} className="flex">
              <Link
                href={section.href}
                aria-current={section === current ? 'page' : undefined}
                className="relative flex items-center px-3 text-body-sm font-medium text-muted transition-colors duration-press hover:text-ink current:text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-ink after:opacity-0 current:after:opacity-100"
              >
                {section.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
