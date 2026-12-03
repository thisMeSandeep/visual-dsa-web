'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { config } from '@/config';

import { Icon } from './icon';
import type { IconName } from './icons';

type Section = { href: string; label: string; icon: IconName; matches: (path: string) => boolean };

/** The three sections. A topic's quiz counts as Practice; the rest of a topic as Learn. */
const SECTIONS: readonly Section[] = [
  {
    href: '/',
    label: 'Learn',
    icon: 'learn',
    matches: (path) => path === '/' || (path.startsWith('/topic/') && !path.endsWith('/practice')),
  },
  {
    href: '/practice',
    label: 'Practice',
    icon: 'practice',
    matches: (path) =>
      path === '/practice' || path === '/revise' || /^\/topic\/[^/]+\/practice$/.test(path),
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: 'settings',
    matches: (path) => path === '/settings',
  },
];

/**
 * The site's navigation: a top bar from md up, a floating tab bar below md. Both are always in the
 * page; CSS shows one, so the swap at the breakpoint needs no JavaScript and never flashes.
 */
export function SiteNav() {
  const pathname = usePathname();
  const current = SECTIONS.find((section) => section.matches(pathname));

  return (
    <>
      <header className="sticky top-0 z-30 hidden h-top-bar border-b-hairline border-line bg-background md:block">
        <nav
          aria-label="Main"
          className="mx-auto flex h-full max-w-content items-center justify-between gap-6 px-6"
        >
          <Link
            href="/"
            className="pressable flex min-h-touch items-center rounded-md text-body font-bold"
          >
            {config.site.name}
          </Link>
          <ul className="flex items-center gap-1">
            {SECTIONS.map((section) => {
              const active = section === current;
              return (
                <li key={section.href}>
                  <Link
                    href={section.href}
                    aria-current={active ? 'page' : undefined}
                    className="pressable tint flex min-h-touch items-center gap-2 rounded-full px-4 text-body-sm font-medium text-ink-2 current:bg-primary-soft current:font-bold current:text-primary"
                  >
                    <Icon name={section.icon} size="xs" weight={active ? 'fill' : 'regular'} />
                    {section.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-tab-bar-gap z-30 flex justify-center px-4 md:hidden"
      >
        <ul className="flex w-full max-w-prose items-center gap-1 rounded-full border-hairline border-line-strong bg-surface-raised p-1.5">
          {SECTIONS.map((section) => {
            const active = section === current;
            return (
              <li key={section.href} className="flex-1">
                <Link
                  href={section.href}
                  aria-current={active ? 'page' : undefined}
                  className="pressable flex h-13 flex-col items-center justify-center gap-0.5 rounded-full text-tab text-ink-2 current:bg-primary-soft current:font-bold current:text-primary"
                >
                  <Icon name={section.icon} size="sm" weight={active ? 'fill' : 'regular'} />
                  {section.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
