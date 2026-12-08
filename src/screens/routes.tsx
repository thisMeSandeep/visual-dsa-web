import { Button } from '@/components/button';
import { SiteFooter } from '@/components/site-footer';
import { SiteNav } from '@/components/site-nav';
import { PATTERN_TOPIC_IDS } from '@/content/registry';

/** The drawing's array: five values at indices 0–4, then the slot that was asked for. */
const VALUES = ['3', '8', '1', '9', '4'] as const;

/**
 * The themed 404 (unknown topics, mistyped URLs), in the site's frame: it renders outside the
 * site layout (app/not-found.tsx), so it brings the top bar and footer itself. Beside the words,
 * a small joke in the canvas's own terms: an array of five, and index 404 out of its range.
 */
export function NotFoundScreen() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteNav patternTopicIds={PATTERN_TOPIC_IDS} />
      <main className="mx-auto grid w-full max-w-content flex-1 content-center items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col items-start gap-6 lg:col-span-6">
          <div className="flex flex-col gap-4">
            <p className="font-mono text-index text-muted">404</p>
            <h1 className="font-serif text-masthead-sm text-balance md:text-masthead-md">
              There’s no page here
            </h1>
            <p className="max-w-prose text-body text-pretty text-ink-2 md:text-caption">
              The link may be mistyped, or the topic may have moved. Every topic is listed on the
              home page.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button label="See all topics" size="lg" href="/#topics" />
            <Button label="Practice" variant="secondary" size="lg" href="/practice" />
          </div>
        </div>
        <figure
          aria-hidden
          className="flex flex-col gap-5 rounded-sheet border-hairline border-line bg-surface-raised p-5 sm:p-8 lg:col-span-6"
        >
          <ol className="flex items-start gap-1.5 sm:gap-2">
            {VALUES.map((value, index) => (
              <li key={index} className="flex flex-col items-center gap-2">
                <span className="flex size-10 items-center justify-center rounded-lg border-control border-ink font-mono text-value font-medium sm:size-12">
                  {value}
                </span>
                <span className="font-mono text-index text-muted">{index}</span>
              </li>
            ))}
            <li className="flex h-10 items-center px-1 font-mono text-value text-muted sm:h-12">
              …
            </li>
            <li className="flex flex-col items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-lg border-control border-dashed border-signal font-mono text-value font-medium text-signal-ink sm:size-12">
                ?
              </span>
              <span className="font-mono text-index text-signal-ink">404</span>
            </li>
          </ol>
          <figcaption className="text-body-sm text-ink-2">
            <span className="font-mono text-signal-ink">pages[404]</span> is out of range: the array
            stops at index 4.
          </figcaption>
        </figure>
      </main>
      <SiteFooter />
    </div>
  );
}
