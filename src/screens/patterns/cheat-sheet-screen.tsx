import Link from 'next/link';

import { Icon } from '@/components/icon';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { CATEGORY_HREFS, CATEGORY_LABELS } from '@/content/schema';

import { CheatSheet } from './cheat-sheet';

/**
 * The patterns cheat sheet (PT-11) on a page of its own, linked from the top bar, the Patterns page
 * and the footer. Prerendered, and readable with JavaScript off.
 */
export function CheatSheetScreen() {
  return (
    <div className="mx-auto flex max-w-content flex-col gap-8 px-4 pt-10 pb-16 sm:px-6 md:gap-10 md:pt-14 md:pb-24">
      <header className="flex max-w-prose flex-col items-start gap-3">
        <Link
          href={CATEGORY_HREFS.patterns}
          className={`flex min-h-touch items-center gap-2 rounded-sm text-body-sm font-medium underline-offset-4 hover:underline ${CATEGORY_TEXT_CLASS.patterns}`}
        >
          <Icon name="cat-patterns" size="sm" weight="duotone" />
          {CATEGORY_LABELS.patterns}
        </Link>
        <h1 className="font-serif text-masthead-sm">Cheat sheet</h1>
        <p className="text-body text-pretty text-ink-2 md:text-caption">
          The words in a problem that point to each pattern, and what it usually costs. Open a
          pattern for its lesson.
        </p>
      </header>
      <CheatSheet />
    </div>
  );
}
