import Link from 'next/link';

import { config } from '@/config';
import { CATEGORY_LABELS, TOPIC_CATEGORIES } from '@/content/schema';

import { Icon } from './icon';
import { SiteMark } from './site-nav';
import { CATEGORY_TEXT_CLASS } from './topic-glyph';

/**
 * X's logo (formerly Twitter), in the text colour. A brand mark, so it isn't a Phosphor icon. The
 * path is copied from src/assets/images/x-formerly-twitter.svg and drawn inline, because that
 * file's fill is fixed white and an <img> of it would vanish on the light theme.
 */
function XLogo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 1227" aria-hidden className={className}>
      <path
        fill="currentColor"
        d="M714.163 519.284 1160.89 0h-105.86L667.137 450.887 357.328 0H0l468.492 681.821L0 1226.37h105.866l409.625-476.152 327.181 476.152H1200L714.137 519.284h.026ZM569.165 687.828l-47.468-67.894-377.686-540.24h162.604l304.797 435.991 47.468 67.894 396.2 566.721H892.476L569.165 687.854v-.026Z"
      />
    </svg>
  );
}

const SITE_LINKS = [
  { href: '/', label: 'Learn' },
  { href: '/practice', label: 'Practice' },
  { href: '/settings', label: 'Settings' },
] as const;

/** A footer link: a full touch target on a phone, a quieter row on larger screens. */
const linkClass =
  'inline-flex min-h-touch items-center gap-2.5 text-body-sm text-ink-2 hover:text-ink md:min-h-8';

/**
 * The foot of every site page (not the focused players), on the surface grey so it reads as its
 * own band. Above a hairline: the site's mark and
 * what it is, then the topic groups (each in its own colour, linking to its place on Home) and the
 * site's sections. Below: where progress is kept, and the site's maker, linking to their X profile.
 */
export function SiteFooter() {
  const { name, author } = config.site;
  return (
    <footer className="bg-surface text-ink-2">
      <div className="mx-auto grid max-w-content grid-cols-2 gap-x-6 gap-y-10 px-4 pt-14 pb-10 sm:px-6 md:grid-cols-12">
        <div className="col-span-2 flex flex-col gap-4 md:col-span-6">
          <p className="flex items-center gap-2.5">
            <SiteMark className="size-7 text-ink" />
            <span className="text-headline font-bold tracking-tight text-ink">{name}</span>
          </p>
          <p className="max-w-xs text-body-sm text-pretty text-muted">
            Learn data structures and algorithms, step by step. Completely free, forever.
          </p>
        </div>
        <nav aria-labelledby="footer-topics" className="md:col-span-3">
          <h2 id="footer-topics" className="pb-2 text-label font-medium text-ink">
            Topics
          </h2>
          <ul>
            {TOPIC_CATEGORIES.map((category) => (
              <li key={category}>
                <Link href={`/#category-${category}`} className={linkClass}>
                  <span className={CATEGORY_TEXT_CLASS[category]}>
                    <Icon name={`cat-${category}`} size="xs" weight="duotone" />
                  </span>
                  {CATEGORY_LABELS[category]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-site" className="md:col-span-3">
          <h2 id="footer-site" className="pb-2 text-label font-medium text-ink">
            Site
          </h2>
          <ul>
            {SITE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t-hairline border-line-strong py-4">
          <p className="text-label text-muted">
            Your progress is saved in this browser. There are no accounts.
          </p>
          <p className="flex items-center gap-1 text-label text-muted">
            Made by
            <a
              href={author.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable tint inline-flex min-h-touch items-center gap-2 rounded-full px-3 font-medium text-ink-2 hover:text-ink"
            >
              <XLogo className="size-3" />
              {author.xHandle}
              <span className="sr-only"> ({author.name}) on X (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
