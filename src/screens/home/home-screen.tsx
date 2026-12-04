// TRIAL (pictures off): restore these with the commented blocks below.
// import Image from 'next/image';

// import heroMeadow from '@/assets/images/hero-meadow.webp';
import { Icon } from '@/components/icon';
// import { OverMeadow } from '@/components/meadow-backdrop';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { CATEGORY_BLURBS, CATEGORY_LABELS } from '@/content/schema';
import { TOPICS, topicsByCategory } from '@/content/registry';

import { ContinueRow } from './continue-row';
import { HeroActions } from './hero-actions';
import { HeroBubbleSort } from './hero-bubble-sort';
import { HomeTopicCard } from './home-topic-card';
import { StepMarker, StepProgress } from './path-progress';

/** Three short strokes above the headline, like a hand-drawn "look". */
function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        <line x1="4" y1="21" x2="11" y2="25" />
        <line x1="10" y1="10" x2="15" y2="17" />
        <line x1="22" y1="4" x2="21" y2="13" />
      </g>
    </svg>
  );
}

/** A loose hand-drawn underline under the highlighted words. */
function Squiggle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden className={className}>
      <path
        d="M3 9 C 45 3, 85 13, 125 7 S 185 4, 197 8"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * Home (F-101): a full-screen hero over a pixel-art meadow, the nav laid on it, with a bubble
 * sort playing beside the headline; then every topic grouped by category. Prerendered; the sort,
 * the resume button and the cards' status lines come alive after load.
 */
export function HomeScreen() {
  const groups = topicsByCategory();
  return (
    <>
      {/* Pulled up under the sticky top bar, which is see-through while it's over the picture. */}
      <section
        id="home-hero"
        aria-labelledby="home-title"
        className="flex min-h-hero flex-col p-2 text-on-image"
      >
        {/* The hero is a blue panel with slightly rounded corners, inset from the window's edges. */}
        <div className="relative isolate flex flex-1 flex-col overflow-hidden rounded-xl bg-hero-sky">
          {/* TRIAL (pictures off): the hero's meadow and its scrim.
        <Image
          src={heroMeadow}
          alt=""
          fill
          preload
          sizes="100vw"
          className="hero-image -z-20 object-cover object-right-bottom md:object-bottom"
        />
        <div aria-hidden className="hero-scrim absolute inset-0 -z-10" />
        */}
          <div className="mx-auto grid w-full max-w-content flex-1 content-center items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col gap-5 lg:col-span-7">
              {/* The price, said up front. The margin keeps the heading's sparkle clear of it. */}
              <p className="glass flex min-h-touch items-center gap-2 self-start rounded-full border-hairline border-glass-line px-4 text-label font-medium text-on-image md:mb-4">
                <Icon name="done" size="xs" tone="hero-highlight" />
                Completely free, forever
              </p>
              <h1
                id="home-title"
                className="relative text-display leading-headline font-bold text-balance md:text-hero md:leading-headline"
              >
                <Sparkle className="absolute -top-7 -left-6 hidden size-8 text-hero-highlight md:block" />
                Learn data structures and algorithms,{' '}
                <span className="relative inline-block text-hero-highlight">
                  step by step
                  <Squiggle className="absolute inset-x-0 -bottom-1.5 h-3 w-full" />
                </span>
              </h1>
              <p className="max-w-prose text-body text-pretty md:text-caption">
                Each lesson shows how a data structure or algorithm works, one step at a time, with
                a clear explanation of every move. There are {TOPICS.length} topics, from arrays to
                Dijkstra’s algorithm.
              </p>
              <div className="pt-3">
                <HeroActions first={TOPICS[0]!} />
              </div>
            </div>
            <div className="lg:col-span-5">
              <HeroBubbleSort />
            </div>
          </div>
          <a
            href="#topics"
            className="glass mx-auto mb-28 flex min-h-touch items-center gap-2 rounded-full border-hairline border-glass-line px-4 text-label font-medium text-on-image focus-visible:outline-on-image"
          >
            <Icon name="down" size="xs" />
            See all {TOPICS.length} topics
          </a>
        </div>
      </section>
      {/* The meadow carries on from the hero's path, and stays put while the list scrolls. */}
      {/* TRIAL (pictures off): the topic list without the pastel meadow behind it.
      <OverMeadow id="topics" className="hero-overlap scroll-mt-top-bar"> */}
      <div id="topics" className="scroll-mt-top-bar">
        <div className="mx-auto flex w-full max-w-content flex-col gap-16 px-6 pt-14 pb-16 sm:px-10 md:pt-20 md:pb-24">
          <ContinueRow />
          {/* The learning path: the categories in curriculum order, one numbered step each, joined
              by a line. Each step's name, blurb and progress stay in view beside its topics. */}
          <ol aria-label="Learning path" className="flex flex-col">
            {groups.map(({ category, topics }, index) => {
              const last = index === groups.length - 1;
              return (
                <li key={category} className="flex gap-4 sm:gap-8">
                  <div className="relative flex w-9 shrink-0 flex-col items-center">
                    {last ? null : (
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line-strong"
                      />
                    )}
                    <StepMarker step={index + 1} topics={topics} />
                  </div>
                  <section
                    aria-labelledby={`category-${category}`}
                    className={`grid min-w-0 flex-1 gap-6 lg:grid-cols-12 lg:gap-10 ${last ? '' : 'pb-16'}`}
                  >
                    <div className="flex flex-col gap-2 lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
                      <h2
                        id={`category-${category}`}
                        className="flex min-h-9 items-center gap-2.5 text-headline"
                      >
                        <span className={CATEGORY_TEXT_CLASS[category]}>
                          <Icon name={`cat-${category}`} size="md" weight="duotone" />
                        </span>
                        {CATEGORY_LABELS[category]}
                      </h2>
                      <p className="text-body-sm text-pretty text-ink-2">
                        {CATEGORY_BLURBS[category]}
                      </p>
                      <StepProgress topics={topics} />
                    </div>
                    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:col-span-9">
                      {topics.map((topic) => (
                        <li key={topic.id}>
                          <HomeTopicCard topic={topic} />
                        </li>
                      ))}
                    </ul>
                  </section>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {/* </OverMeadow> */}
    </>
  );
}
