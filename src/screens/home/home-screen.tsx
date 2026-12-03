import { CATEGORY_LABELS } from '@/content/schema';
import { topicsByCategory } from '@/content/registry';

import { HomeTopicCard } from './home-topic-card';

/** Home (F-101): every topic, grouped by category. Prerendered; status lines fill in after load. */
export function HomeScreen() {
  const groups = topicsByCategory();
  return (
    <div className="mx-auto flex max-w-content flex-col gap-12 px-6 py-8 md:py-12">
      <header className="flex max-w-prose flex-col gap-2">
        <h1 className="text-title font-bold">Learn</h1>
        <p className="text-body text-ink-2">
          Pick a topic. Each lesson draws the structure and moves it one step at a time.
        </p>
      </header>
      {groups.map(({ category, topics }) => (
        <section
          key={category}
          aria-labelledby={`category-${category}`}
          className="flex flex-col gap-4"
        >
          <h2 id={`category-${category}`} className="text-headline font-bold">
            {CATEGORY_LABELS[category]}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {topics.map((topic) => (
              <li key={topic.id}>
                <HomeTopicCard topic={topic} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
