import { config } from '@/config';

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

/**
 * The foot of every site page (not the focused players): the site's mark and name on the left,
 * its maker on the right, linking to their X profile.
 */
export function SiteFooter() {
  const { name, author } = config.site;
  return (
    <footer className="border-t-hairline border-line bg-background text-ink-2">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 sm:px-6">
        <p className="flex items-center gap-2.5 text-body-sm">
          <SiteMark className="size-6 text-ink" />
          <span className="font-bold tracking-tight text-ink">{name}</span>
        </p>
        <p className="flex items-center gap-1 text-body-sm text-muted">
          Made by
          <a
            href={author.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable tint inline-flex min-h-touch items-center gap-2 rounded-full px-3 font-medium text-ink-2 hover:text-ink"
          >
            <XLogo className="size-3.5" />
            {author.name}
            <span className="sr-only"> on X (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </footer>
  );
}
