'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { config } from '@/config';

import { Tooltip } from './tooltip';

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

/**
 * The site's logo, the app icon's binary tree: an orange root over four hollow nodes. Redrawn
 * from the icon (1024 units) with thicker strokes, because at nav size the icon's own lines would
 * fall under a pixel. Lines take the text colour; the root is the "look here" orange.
 */
export function SiteMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="30 30 964 964" aria-hidden className={`size-8 ${className}`}>
      <g stroke="currentColor" strokeWidth="56" strokeLinecap="round" fill="none">
        <line x1="499" y1="279" x2="377" y2="441" />
        <line x1="651" y1="279" x2="773" y2="441" />
        <line x1="260" y1="642" x2="195" y2="790" />
        <line x1="354" y1="642" x2="418" y2="790" />
        <circle cx="307" cy="535" r="96" />
        <circle cx="843" cy="535" r="96" />
        <circle cx="157" cy="877" r="74" />
        <circle cx="456" cy="877" r="74" />
      </g>
      <circle cx="575" cy="178" r="126" className="fill-signal" />
    </svg>
  );
}

/** The section links: pills, the current one solid. */
const LINK = {
  base: 'pressable flex h-9 items-center rounded-full px-4 text-body-sm font-medium pointer-coarse:h-11 max-sm:px-3',
  current: 'bg-ink text-background',
  other: 'tint text-ink-2 hover:text-ink',
} as const;

/**
 * The site's mark as a link Home, for the focused players' top bars (lesson, sandbox), which have
 * no site nav. It replaces a back arrow, whose target (the topic page) learners didn't expect.
 */
export function HomeLink() {
  return (
    <Tooltip text="Home">
      <Link
        href="/"
        aria-label="Visual DSA home"
        className="pressable tint inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink"
      >
        <SiteMark className="size-7" />
      </Link>
    </Tooltip>
  );
}

/**
 * The site's top bar, at every width: the logo on the left, the three sections as pills on the
 * right. Solid on every page; Home's hero is a panel below it.
 */
export function SiteNav() {
  const pathname = usePathname();
  const current = SECTIONS.find((section) => section.matches(pathname));

  return (
    <header className="sticky top-0 z-30 border-b-hairline border-line bg-background text-ink">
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
        <ul className="flex items-center gap-1.5 sm:gap-2">
          {SECTIONS.map((section) => {
            const active = section === current;
            return (
              <li key={section.href}>
                <Link
                  href={section.href}
                  aria-current={active ? 'page' : undefined}
                  className={`${LINK.base} ${active ? LINK.current : LINK.other}`}
                >
                  {section.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
