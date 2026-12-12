'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { config } from '@/config';

import { SidePanel } from './dialog';
import { IconButton } from './icon-button';
import { Tooltip } from './tooltip';

type Section = {
  href: string;
  label: string;
  /** Whether the page at `path` belongs to this section. `isPattern` tells a pattern topic. */
  matches: (path: string, isPattern: (topicId: string) => boolean) => boolean;
};

/** A topic's own pages, but not its quiz: /topic/<id>, /learn and /play. Its id, or undefined. */
const topicOf = (path: string) =>
  path.endsWith('/practice') ? undefined : /^\/topic\/([^/]+)/.exec(path)?.[1];

/**
 * The sections. A topic's quiz counts as Practice; the rest of a topic as Learn, or as
 * Patterns for an interview pattern topic.
 */
const SECTIONS: readonly Section[] = [
  {
    href: '/',
    label: 'Learn',
    matches: (path, isPattern) => {
      const topicId = topicOf(path);
      return path === '/' || (topicId !== undefined && !isPattern(topicId));
    },
  },
  {
    href: '/patterns',
    label: 'Patterns',
    matches: (path, isPattern) => {
      const topicId = topicOf(path);
      return path === '/patterns' || (topicId !== undefined && isPattern(topicId));
    },
  },
  {
    href: '/patterns/cheat-sheet',
    label: 'Cheat sheet',
    matches: (path) => path === '/patterns/cheat-sheet',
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
 * The site's logo: a small binary tree, an orange root over three hollow nodes, drawn with thin
 * strokes to sit beside the serif wordmark. Lines take the text colour; the root is the
 * "look here" orange.
 */
export function SiteMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden className={`size-8 ${className}`}>
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none">
        <path d="M9 8 6.8 19M10.5 7.5l3 11.5M11.5 6l8 3" />
        <circle cx="6" cy="22" r="3" />
        <circle cx="14" cy="22" r="3" />
        <circle cx="22" cy="10" r="3" />
      </g>
      <circle cx="9" cy="5" r="3" className="fill-signal" />
    </svg>
  );
}

/** The section links: plain words, the current one in ink with a hairline under it. */
const LINK = {
  base: 'flex min-h-touch items-center rounded-sm whitespace-nowrap px-1 text-body-sm font-medium underline-offset-8 decoration-1',
  current: 'text-ink underline',
  other: 'text-ink-2 hover:text-ink',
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
 * The sections on a phone (below sm): a button at the end of the bar opens them in the side panel,
 * one to a row. It remembers the page it was opened on rather than a plain open flag, so leaving
 * that page in any way, the browser's Back included, closes it.
 */
function SectionsMenu({ current }: { current: Section | undefined }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  return (
    <SidePanel
      title="Menu"
      open={openOn === pathname}
      onOpenChange={(open) => setOpenOn(open ? pathname : null)}
      trigger={
        <IconButton icon="menu" label="Menu" tooltip={false} className="-mr-2.5 sm:hidden" />
      }
    >
      <nav aria-label="Sections">
        <ul className="flex flex-col divide-y divide-line">
          {SECTIONS.map((section) => {
            const active = section === current;
            return (
              <li key={section.href}>
                <Link
                  href={section.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpenOn(null)}
                  className={`flex min-h-14 items-center rounded-sm text-headline underline-offset-8 decoration-1 ${active ? LINK.current : LINK.other}`}
                >
                  {section.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </SidePanel>
  );
}

/**
 * The site's top bar, at every width: the mark and the serif wordmark on the left, the sections as
 * words on the right, or behind a menu button below sm. Solid on every page but Home, where it
 * lies see-through over the hero's paper until the page scrolls (over-hero).
 *
 * `patternTopicIds` come from the server (content/registry.ts PATTERN_TOPICS), so the nav knows
 * which topics belong to Patterns without loading the topic registry in the browser.
 */
export function SiteNav({ patternTopicIds }: { patternTopicIds: readonly string[] }) {
  const pathname = usePathname();
  const isPattern = (topicId: string) => patternTopicIds.includes(topicId);
  const current = SECTIONS.find((section) => section.matches(pathname, isPattern));

  return (
    <header
      className={`sticky top-0 z-30 border-b-hairline border-line bg-background text-ink ${pathname === '/' ? 'over-hero' : ''}`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-top-bar max-w-content items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link href="/" className="flex min-h-touch shrink-0 items-center gap-2 rounded-sm">
          <SiteMark className="size-7" />
          <span className="font-serif text-wordmark whitespace-nowrap">{config.site.name}</span>
        </Link>
        <ul className="flex items-center gap-4 max-sm:hidden md:gap-6">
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
        <SectionsMenu current={current} />
      </nav>
    </header>
  );
}
