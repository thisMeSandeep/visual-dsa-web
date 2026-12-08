import Link from 'next/link';

import { Icon } from '@/components/icon';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { PATTERN_TOPICS } from '@/content/registry';
import { CATEGORY_BLURBS, CATEGORY_LABELS } from '@/content/schema';
import { HomeTopicCard } from '@/screens/home/home-topic-card';
import { StepProgress } from '@/screens/home/path-progress';

/**
 * Interview patterns (docs/patterns.md): the section's own page, linked from the top bar. What
 * the patterns are and how their lessons run, then every pattern topic as a card with the
 * learner's progress. Spot the pattern and the cheat sheet join it later (Step 7C.10).
 * Prerendered; the cards' status lines and the progress fill in after load.
 */
export function PatternsScreen() {
  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 pt-12 pb-16 sm:px-6 md:gap-14 md:pt-16 md:pb-24">
      <header className="flex max-w-prose flex-col gap-3">
        <p
          className={`flex items-center gap-2 text-body-sm font-medium ${CATEGORY_TEXT_CLASS.patterns}`}
        >
          <Icon name="cat-patterns" size="sm" weight="duotone" />
          For coding interviews
        </p>
        <h1 className="font-serif text-masthead-sm">{CATEGORY_LABELS.patterns}</h1>
        <p className="text-body text-pretty text-ink-2 md:text-caption">
          {CATEGORY_BLURBS.patterns} Each lesson starts with the clues to look for, traces the
          classic problems, and ends with a template you can reuse.
        </p>
        <p className="text-body-sm text-pretty text-ink-2">
          The patterns build on the structures in{' '}
          <Link href="/#topics" className="font-medium text-ink underline underline-offset-4">
            the learning path
          </Link>
          , so start there if one is new to you.
        </p>
      </header>
      <section aria-labelledby="pattern-topics" className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between gap-4 border-t-hairline border-line pt-10 md:pt-12">
          <h2 id="pattern-topics" className="font-serif text-title md:text-display">
            The patterns
          </h2>
          <StepProgress topics={PATTERN_TOPICS} />
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3">
          {PATTERN_TOPICS.map((topic) => (
            <li key={topic.id}>
              <HomeTopicCard topic={topic} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
