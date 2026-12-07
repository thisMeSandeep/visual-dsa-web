'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, type MouseEvent } from 'react';

import { Icon } from './icon';

/**
 * Pages seen in this tab since the site loaded, counted by NavigationTracker. More than one means
 * the browser's previous entry is a page of this site, so Back can return to it; otherwise (a
 * shared link, a new tab, a reload) Back follows its own link instead of leaving the site.
 */
let pagesSeen = 0;
/** The last page counted: an effect that runs twice (React's development checks) counts once. */
let lastPathname: string | undefined;

/** Counts page changes for BackLink. Rendered once, in the root layout. */
export function NavigationTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === lastPathname) return;
    lastPathname = pathname;
    pagesSeen += 1;
  }, [pathname]);
  return null;
}

/**
 * The players' Back link (sandbox, quiz, revise): an arrow, and the word from `sm` up. It takes
 * the learner back to where they came from, keeping that page's place and scroll; when they came
 * from outside the site it goes to `fallback` (the topic's page, or Practice). A real link, so it
 * works without script and opens in a new tab like any other.
 */
export function BackLink({ fallback }: { fallback: string }) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const plainClick =
      event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (!plainClick || pagesSeen <= 1) return;
    event.preventDefault();
    // The browser's own Back: Next's router restores the page on `popstate`.
    window.history.back();
  };
  return (
    <Link
      href={fallback}
      onClick={onClick}
      aria-label="Back"
      className="pressable tint inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-body-sm font-medium text-ink sm:pr-3.5 sm:pl-3"
    >
      <Icon name="go-back" size="md" />
      <span className="max-sm:hidden" aria-hidden>
        Back
      </span>
    </Link>
  );
}
