import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { PinnedSection } from '@/components/pinned-section';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { CATEGORY_BLURBS, CATEGORY_LABELS } from '@/content/schema';
import { PATTERN_TOPICS, TOPICS, pathGroups } from '@/content/registry';

import { ContinueRow } from './continue-row';
import { HeroActions } from './hero-actions';
import { HeroBubbleSort } from './hero-bubble-sort';
import { HeroFragments } from './hero-fragments';
import { HomeTopicCard } from './home-topic-card';
import { StepProgress } from './path-progress';

/**
 * Home (F-101): a paper hero under a see-through nav, the serif headline centred over a live
 * bubble sort on a sheet with notes in its margin; then the learning path, every topic grouped by
 * category, ending on a pointer to Interview patterns, which has its own page (/patterns).
 * Prerendered; the sort, the resume button and the cards' status lines come alive after load.
 */
export function HomeScreen() {
  const groups = pathGroups();
  const pathTopics = groups.reduce((count, group) => count + group.topics.length, 0);
  return (
    <>
      {/* Pulled up under the top bar, which is see-through over the paper until the page scrolls. */}
      <section
        id="home-hero"
        aria-labelledby="home-title"
        className="hero-mist relative isolate -mt-top-bar overflow-hidden px-4 pt-top-bar sm:px-6"
      >
        <HeroFragments />
        <div className="mx-auto flex max-w-content flex-col items-center pt-10 text-center md:pt-14">
          {/* The price, said up front. */}
          <p className="flex min-h-9 items-center gap-2 rounded-full border-hairline border-line-strong bg-surface-raised/60 py-1 pr-4 pl-2 text-body-sm text-ink-2">
            <Icon name="included" size="sm" weight="fill" tone="success" />
            Free forever, no account needed
          </p>
          <h1
            id="home-title"
            className="mt-6 flex flex-col gap-2 font-serif text-masthead-sm lg:gap-3 lg:text-masthead-md"
          >
            {/* Two lines, the subject then the way: the first wraps only on a narrow screen. */}
            <span className="text-balance">Learn data structures and algorithms,</span>{' '}
            <span>step by step.</span>
          </h1>
          <p className="mt-5 max-w-prose text-body text-pretty text-ink-2 md:text-caption">
            Every lesson is an animation you can pause, rewind and replay, with a plain explanation
            of each move. {TOPICS.length} topics, from arrays to interview patterns.
          </p>
          <div className="mt-8">
            <HeroActions first={TOPICS[0]!} />
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-sheet md:mt-14">
          <HeroBubbleSort />
        </div>
        <a
          href="#topics"
          className="mx-auto mt-8 mb-4 flex min-h-touch w-fit items-center gap-2 rounded-full px-4 text-body-sm font-medium text-ink-2 hover:text-ink"
        >
          <Icon name="down" size="xs" />
          See the learning path
        </a>
      </section>
      <div id="topics" className="scroll-mt-top-bar">
        <div className="mx-auto flex w-full max-w-content flex-col gap-14 px-4 pt-14 pb-16 sm:px-6 md:pt-20 md:pb-24">
          <ContinueRow />
          <section aria-labelledby="path-title" className="flex flex-col gap-8 md:gap-10">
            <header className="flex flex-col gap-3">
              <h2 id="path-title" className="font-serif text-title md:text-display">
                The learning path
              </h2>
              <p className="max-w-prose text-body text-pretty text-ink-2">
                {pathTopics} topics in {groups.length} parts, from how an algorithm&rsquo;s cost is
                measured to dynamic programming. Each part builds on the one before, and every topic
                stands on its own.
              </p>
            </header>
            {/* The categories in curriculum order. On wide screens each one's name, blurb and
                progress stay pinned on the left while its topics scroll past on the right. */}
            <ol aria-label="Learning path" className="flex flex-col">
              {groups.map(({ category, topics }) => (
                <li key={category}>
                  <PinnedSection
                    id={`category-${category}`}
                    title={CATEGORY_LABELS[category]}
                    level="h3"
                    icon={
                      <span className={CATEGORY_TEXT_CLASS[category]}>
                        <Icon name={`cat-${category}`} size="md" weight="duotone" />
                      </span>
                    }
                    aside={
                      <>
                        <p className="max-w-prose text-body-sm text-pretty text-ink-2">
                          {CATEGORY_BLURBS[category]}
                        </p>
                        <StepProgress topics={topics} />
                      </>
                    }
                  >
                    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3">
                      {/* A part with one topic gets one wide card (drawing beside the text),
                          rather than one narrow card beside two empty columns. */}
                      {topics.map((topic) => (
                        <li key={topic.id} className={topics.length === 1 ? 'md:col-span-2' : ''}>
                          <HomeTopicCard topic={topic} wide={topics.length === 1} />
                        </li>
                      ))}
                    </ul>
                  </PinnedSection>
                </li>
              ))}
            </ol>
            {/* After the path: the interview patterns, on a page of their own. */}
            <PinnedSection
              id="next-patterns"
              title={`Then: ${CATEGORY_LABELS.patterns.toLowerCase()}`}
              level="h3"
              icon={
                <span className={CATEGORY_TEXT_CLASS.patterns}>
                  <Icon name="cat-patterns" size="md" weight="duotone" />
                </span>
              }
              aside={
                <p className="shrink-0 text-label text-muted">
                  {PATTERN_TOPICS.length} {PATTERN_TOPICS.length === 1 ? 'topic' : 'topics'}
                </p>
              }
            >
              <div className="flex flex-col items-start gap-5 rounded-sheet border-hairline border-line bg-surface-raised p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
                <p className="max-w-prose text-body text-pretty text-ink-2">
                  {CATEGORY_BLURBS.patterns} Each one starts with the clues to look for in a
                  question.
                </p>
                <Button label="See the patterns" variant="secondary" href="/patterns" />
              </div>
            </PinnedSection>
          </section>
        </div>
      </div>
    </>
  );
}
