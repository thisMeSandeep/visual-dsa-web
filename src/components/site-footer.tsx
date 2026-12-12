import Link from 'next/link';

import { config } from '@/config';
import {
  CATEGORY_HREFS,
  CATEGORY_LABELS,
  CHEAT_SHEET_HREF,
  TOPIC_CATEGORIES,
} from '@/content/schema';

import { Button } from './button';
import { SiteMark } from './site-nav';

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

/** The top bar's sections, in its order. */
const SITE_LINKS = [
  { href: '/', label: 'Learn' },
  { href: '/patterns', label: 'Patterns' },
  { href: CHEAT_SHEET_HREF, label: 'Cheat sheet' },
  { href: '/practice', label: 'Practice' },
  { href: '/settings', label: 'Settings' },
] as const;

/** The signature's letters: the site's name as an array, the space between the words an empty slot. */
const SIGNATURE = ['V', 'I', 'S', 'U', 'A', 'L', '', 'D', 'S', 'A'] as const;

/** A footer link: a full touch target on a phone, a quieter row on larger screens. */
const linkClass =
  'inline-flex min-h-touch items-center rounded-sm text-body-sm text-footer-ink-2 hover:text-footer-ink focus-visible:outline-footer-ink md:min-h-8';

/**
 * The foot of every site page (not the focused players): a charcoal band in both themes, so each
 * page ends on a definite close. A closing line in the serif with a way back to the topics, the
 * topic groups and the site's sections, then the signature: "VISUAL DSA" as a row of array tiles
 * with their indices, the site's name drawn as the thing it teaches. Below a hairline: where
 * progress is kept, and the site's maker, linking to their X profile.
 */
export function SiteFooter() {
  const { author } = config.site;
  return (
    <footer className="bg-footer text-footer-ink-2">
      <div className="mx-auto max-w-content px-4 pt-16 sm:px-6 md:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-12">
          <div className="col-span-2 flex flex-col items-start gap-5 md:col-span-6">
            <SiteMark className="text-footer-ink" />
            <p className="max-w-sm font-serif text-masthead-sm text-balance text-footer-ink">
              Pick a topic and press play.
            </p>
            <p className="max-w-sm text-body text-pretty text-footer-ink-2">
              Every lesson is free, from arrays to interview patterns, with nothing to sign up for.
            </p>
            <Button label="See all topics" href="/#topics" variant="footer" size="lg" />
          </div>
          <nav aria-labelledby="footer-topics" className="md:col-span-3 md:col-start-8">
            <h2 id="footer-topics" className="pb-2 text-label font-medium text-footer-ink">
              Topics
            </h2>
            <ul>
              {TOPIC_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link href={CATEGORY_HREFS[category]} className={linkClass}>
                    {CATEGORY_LABELS[category]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-site" className="md:col-span-2">
            <h2 id="footer-site" className="pb-2 text-label font-medium text-footer-ink">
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

        {/* The signature. Decoration: the site's name is in the top bar and the page title. */}
        <div aria-hidden className="footer-tiles mt-16 md:mt-24">
          <ol className="grid grid-cols-10 gap-1.5 sm:gap-3 md:gap-4">
            {SIGNATURE.map((letter, index) => (
              <li key={index} className="flex flex-col items-center gap-2 sm:gap-3">
                <span
                  className={`footer-tile flex aspect-square w-full items-center justify-center border-control font-serif font-medium text-footer-ink ${
                    letter ? 'border-footer-line-strong' : 'border-dashed border-footer-line'
                  }`}
                >
                  {letter}
                </span>
                <span className="font-mono text-index text-footer-muted">{index}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t-hairline border-footer-line py-4 md:mt-16">
          <p className="text-label text-footer-muted">
            Your progress is saved in this browser. There are no accounts.
          </p>
          <p className="flex items-center gap-1 text-label text-footer-muted">
            Made by
            <a
              href={author.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex min-h-touch items-center gap-2 rounded-full px-3 font-medium text-footer-ink-2 hover:text-footer-ink focus-visible:outline-footer-ink"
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
