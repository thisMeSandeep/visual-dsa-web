import Image from 'next/image';

import heroMeadow from '@/assets/images/hero-meadow.webp';
import meadowFrame from '@/assets/images/meadow-frame.webp';
import { Icon } from '@/components/icon';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { config } from '@/config';
import { CATEGORY_LABELS } from '@/content/schema';
import { TOPICS, topicsByCategory } from '@/content/registry';

import { HeroActions } from './hero-actions';
import { HeroBubbleSort } from './hero-bubble-sort';
import { HomeTopicCard } from './home-topic-card';

const plural = (count: number) => `${count} ${count === 1 ? 'topic' : 'topics'}`;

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
        className="hero-fade relative isolate z-10 -mt-top-bar flex min-h-svh flex-col overflow-hidden bg-hero-sky text-on-image text-shadow-on-image"
      >
        <Image
          src={heroMeadow}
          alt=""
          fill
          preload
          sizes="100vw"
          className="hero-image -z-20 object-cover object-right-bottom md:object-bottom"
        />
        <div aria-hidden className="hero-scrim absolute inset-0 -z-10" />
        <div className="mx-auto grid w-full max-w-content flex-1 content-center items-center gap-10 px-4 pt-24 pb-10 sm:px-6 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <h1
              id="home-title"
              className="relative text-display font-bold text-balance md:text-hero"
            >
              <Sparkle className="absolute -top-7 -left-6 hidden size-8 text-hero-highlight md:block" />
              <span className="lg:block">Watch algorithms work,</span>{' '}
              <span className="lg:block">
                <span className="relative inline-block text-hero-highlight">
                  one step
                  <Squiggle className="absolute inset-x-0 -bottom-1.5 h-3 w-full" />
                </span>{' '}
                at a time
              </span>
            </h1>
            <p className="max-w-prose text-body text-pretty md:text-caption">
              {TOPICS.length} topics, from arrays to Dijkstra. Each lesson draws the structure and
              moves it while you read why.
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
      </section>
      {/* The meadow carries on from the hero's path: it rises with the page until it meets the
          top, then stays put (sticky, in the same grid cell as the list) while the list scrolls
          over it. */}
      <div id="topics" className="hero-overlap relative isolate grid scroll-mt-top-bar">
        <div aria-hidden className="sticky top-0 -z-10 col-start-1 row-start-1 h-svh self-start">
          <div className="relative size-full">
            <Image
              src={meadowFrame}
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-top"
            />
            <div className="meadow-veil absolute inset-0" />
          </div>
        </div>
        <div className="col-start-1 row-start-1 mx-auto flex w-full max-w-content flex-col gap-14 px-6 pt-32 pb-16 sm:px-10 md:pt-40 md:pb-24">
          {groups.map(({ category, topics }) => {
            const wide = topics.length <= config.home.wideCardsUpTo;
            return (
              <section
                key={category}
                aria-labelledby={`category-${category}`}
                className="flex flex-col gap-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 id={`category-${category}`} className="flex items-center gap-3 text-headline">
                    <span className={CATEGORY_TEXT_CLASS[category]}>
                      <Icon name={`cat-${category}`} size="md" weight="duotone" />
                    </span>
                    {CATEGORY_LABELS[category]}
                  </h2>
                  <p className="text-label text-muted">{plural(topics.length)}</p>
                </div>
                <ul
                  className={`grid gap-4 sm:gap-5 ${
                    wide ? 'lg:grid-cols-2' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                  }`}
                >
                  {topics.map((topic) => (
                    <li key={topic.id}>
                      <HomeTopicCard topic={topic} wide={wide} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
