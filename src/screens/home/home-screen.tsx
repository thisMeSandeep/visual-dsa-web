import { CATEGORY_LABELS } from '@/content/schema';
import { TOPICS, topicsByCategory } from '@/content/registry';

import { HeroActions } from './hero-actions';
import { HeroPreview } from './hero-preview';
import { HomeTopicCard } from './home-topic-card';

const plural = (count: number) => `${count} ${count === 1 ? 'topic' : 'topics'}`;

/**
 * Home (F-101): a hero that shows a lesson playing, then every topic grouped by category.
 * Prerendered; the preview, the resume button and the cards' status lines fill in after load.
 */
export function HomeScreen() {
  const groups = topicsByCategory();
  return (
    <>
      <section aria-labelledby="home-title" className="border-b-hairline border-line">
        <div className="mx-auto grid max-w-content items-center gap-10 px-4 py-12 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-5 lg:col-span-7">
            {/* Two phrases, each kept whole on a wide screen. */}
            <h1 id="home-title" className="text-display md:text-hero">
              <span className="lg:block">Watch algorithms work,</span>{' '}
              <span className="lg:block">one step at a time</span>
            </h1>
            <p className="max-w-prose text-body text-pretty text-ink-2 md:text-caption">
              {TOPICS.length} topics, from arrays to Dijkstra. Each lesson draws the structure and
              moves it while you read why.
            </p>
            <div className="pt-3">
              <HeroActions first={TOPICS[0]!} />
            </div>
          </div>
          <div className="lg:col-span-5">
            <HeroPreview />
          </div>
        </div>
      </section>
      <div className="mx-auto flex max-w-content flex-col gap-14 px-4 py-12 sm:px-6 md:py-16">
        {groups.map(({ category, topics }) => (
          <section
            key={category}
            aria-labelledby={`category-${category}`}
            className="flex flex-col gap-5"
          >
            <div className="flex items-baseline justify-between gap-4 border-b-hairline border-line pb-3">
              <h2 id={`category-${category}`} className="text-headline">
                {CATEGORY_LABELS[category]}
              </h2>
              <p className="text-label text-muted">{plural(topics.length)}</p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {topics.map((topic) => (
                <li key={topic.id}>
                  <HomeTopicCard topic={topic} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
