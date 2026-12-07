import { Icon } from '@/components/icon';
// TRIAL (pictures off): restore this with the commented blocks below.
// import { OverMeadow } from '@/components/meadow-backdrop';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { CATEGORY_BLURBS, CATEGORY_LABELS } from '@/content/schema';
import { TOPICS, topicsByCategory } from '@/content/registry';

import { ContinueRow } from './continue-row';
import { HeroActions } from './hero-actions';
import { HeroBubbleSort } from './hero-bubble-sort';
import { HeroFragments } from './hero-fragments';
import { HomeTopicCard } from './home-topic-card';
import { StepProgress } from './path-progress';

/**
 * Home (F-101): a paper hero under a see-through nav, the serif headline centred over a live
 * bubble sort on a sheet with notes in its margin; then every topic grouped by category.
 * Prerendered; the sort, the resume button and the cards' status lines come alive after load.
 */
export function HomeScreen() {
  const groups = topicsByCategory();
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
            className="mt-6 max-w-masthead font-serif text-masthead-sm text-balance md:text-masthead"
          >
            Learn data structures and algorithms, step by step.
          </h1>
          <p className="mt-5 max-w-prose text-body text-pretty text-ink-2 md:text-caption">
            Every lesson is an animation you can pause, rewind and replay, with a plain explanation
            of each move. {TOPICS.length} topics, from arrays to dynamic programming.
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
          See all {TOPICS.length} topics
        </a>
      </section>
      {/* The meadow carries on from the hero's path, and stays put while the list scrolls. */}
      {/* TRIAL (pictures off): the topic list without the pastel meadow behind it.
      <OverMeadow id="topics" className="hero-overlap scroll-mt-top-bar"> */}
      <div id="topics" className="scroll-mt-top-bar">
        <div className="mx-auto flex w-full max-w-content flex-col gap-14 px-4 pt-14 pb-16 sm:px-6 md:pt-20 md:pb-24">
          <ContinueRow />
          <section aria-labelledby="path-title" className="flex flex-col gap-8 md:gap-10">
            <header className="flex flex-col gap-3">
              <h2 id="path-title" className="font-serif text-title md:text-display">
                The learning path
              </h2>
              <p className="max-w-prose text-body text-pretty text-ink-2">
                {TOPICS.length} topics in {groups.length} parts, from how an algorithm&rsquo;s cost
                is measured to dynamic programming. Each part builds on the one before, and every
                topic stands on its own.
              </p>
            </header>
            {/* The categories in curriculum order. On wide screens each one's name, blurb and
                progress stay pinned on the left while its topics scroll past on the right. */}
            <ol aria-label="Learning path" className="flex flex-col">
              {groups.map(({ category, topics }) => (
                <li key={category} className="border-t-hairline border-line py-10 md:py-12">
                  <section
                    aria-labelledby={`category-${category}`}
                    className="grid gap-6 lg:grid-cols-12 lg:gap-10"
                  >
                    <header className="flex flex-col gap-3 lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
                      {/* The icon beside the name, or above it in the pinned column. */}
                      <div className="flex items-center gap-3 lg:flex-col lg:items-start">
                        <span className={CATEGORY_TEXT_CLASS[category]}>
                          <Icon name={`cat-${category}`} size="md" weight="duotone" />
                        </span>
                        <h3
                          id={`category-${category}`}
                          className="scroll-mt-24 font-serif text-title"
                        >
                          {CATEGORY_LABELS[category]}
                        </h3>
                      </div>
                      <p className="max-w-prose text-body-sm text-pretty text-ink-2">
                        {CATEGORY_BLURBS[category]}
                      </p>
                      <StepProgress topics={topics} />
                    </header>
                    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:col-span-9">
                      {/* A part with one topic gets one wide card (drawing beside the text),
                          rather than one narrow card beside two empty columns. */}
                      {topics.map((topic) => (
                        <li key={topic.id} className={topics.length === 1 ? 'md:col-span-2' : ''}>
                          <HomeTopicCard topic={topic} wide={topics.length === 1} />
                        </li>
                      ))}
                    </ul>
                  </section>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      {/* </OverMeadow> */}
    </>
  );
}
