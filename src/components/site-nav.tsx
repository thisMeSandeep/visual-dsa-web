'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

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

/**
 * The site's logo, the app icon's binary tree: an orange root over four hollow nodes. Redrawn
 * from the icon (1024 units) with thicker strokes, because at nav size the icon's own lines would
 * fall under a pixel. Lines take the text colour (ink, or white over the Home picture); the root is
 * the "look here" orange.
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

/**
 * Whether the top bar is over Home's hero picture: true at the top of Home, false once the hero
 * has scrolled up past the bar, and on every other page.
 */
function useOverHero(home: boolean, bar: React.RefObject<HTMLElement | null>) {
  const [over, setOver] = useState(true);
  useEffect(() => {
    const hero = home ? document.getElementById('home-hero') : null;
    if (!hero) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setOver(hero.getBoundingClientRect().bottom > (bar.current?.offsetHeight ?? 0)),
      );
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [home, bar]);
  return home && over;
}

/** The section links: pills, the current one solid. Glass over the Home picture. */
const LINK = {
  base: 'pressable flex h-9 items-center rounded-full px-4 text-body-sm font-medium pointer-coarse:h-11 max-sm:px-3',
  image: {
    current: 'bg-on-image text-on-image-ink text-shadow-none focus-visible:outline-on-image',
    other: 'glass text-on-image hover:bg-glass-strong focus-visible:outline-on-image',
  },
  page: { current: 'bg-ink text-background', other: 'tint text-ink-2 hover:text-ink' },
} as const;

/**
 * The site's top bar, at every width: the logo on the left, the three sections as pills on the
 * right. On Home it lies see-through over the hero's picture, and turns solid once you scroll
 * past it.
 */
export function SiteNav() {
  const pathname = usePathname();
  const current = SECTIONS.find((section) => section.matches(pathname));
  const bar = useRef<HTMLElement>(null);
  const overImage = useOverHero(pathname === '/', bar);
  const look = overImage ? LINK.image : LINK.page;

  return (
    <header
      ref={bar}
      className={`sticky top-0 z-30 border-b-hairline transition-colors duration-press ${
        overImage
          ? 'border-transparent text-on-image text-shadow-on-image'
          : 'border-line bg-background text-ink'
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-top-bar max-w-content items-center justify-between gap-6 px-4 sm:px-6"
      >
        <Link
          href="/"
          className={`flex min-h-touch items-center gap-2.5 rounded-sm text-body font-bold tracking-tight ${
            overImage ? 'focus-visible:outline-on-image' : ''
          }`}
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
                  className={`${LINK.base} ${active ? look.current : look.other}`}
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
