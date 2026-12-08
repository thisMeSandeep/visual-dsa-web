import Link from 'next/link';

import { Icon } from '@/components/icon';
import { PinnedSection } from '@/components/pinned-section';
import { ReferenceBlocks } from '@/components/reference-sheet';
import { TopicArt } from '@/components/topic-art';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { TOPIC_REFERENCES } from '@/content/registry';
import { CATEGORY_HREFS, CATEGORY_LABELS, type TopicMeta } from '@/content/schema';

import { ChapterCount, ChapterList, TopicActions } from './topic-progress';

/**
 * The topic page (F-102), in the site's editorial look. The header says what the topic is and how
 * to begin (Start, Sandbox, Practice): its part as a link back to where it's listed (Home's path, or /patterns), the serif title
 * and the summary, with the topic's drawing on a sheet beside it whose foot says how it scales, a row a measure.
 * Below, in pinned sections like Home's: the chapters, then each tab of the reference sheet.
 * Prerendered; only the actions and chapter marks depend on saved progress.
 */
export function TopicScreen({ topic }: { topic: TopicMeta }) {
  const reference = TOPIC_REFERENCES[topic.id as keyof typeof TOPIC_REFERENCES];
  return (
    <div className="mx-auto flex max-w-content flex-col px-4 pt-10 pb-16 sm:px-6 md:pt-16 md:pb-24">
      <header className="grid items-center gap-10 pb-12 md:pb-16 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col items-start gap-6 lg:col-span-7">
          <div className="flex flex-col items-start gap-4">
            <Link
              href={CATEGORY_HREFS[topic.category]}
              className={`flex min-h-touch items-center gap-2 rounded-sm text-body-sm font-medium underline-offset-4 hover:underline ${CATEGORY_TEXT_CLASS[topic.category]}`}
            >
              <Icon name={`cat-${topic.category}`} size="sm" weight="duotone" />
              {CATEGORY_LABELS[topic.category]}
            </Link>
            <h1 className="font-serif text-masthead-sm text-balance lg:text-masthead-md">
              {topic.title}
            </h1>
            <p className="max-w-prose text-body text-pretty text-ink-2 md:text-caption">
              {topic.summary}
            </p>
          </div>
          <TopicActions topic={topic} />
        </div>
        <figure className="flex w-full flex-col rounded-sheet max-lg:max-w-lg border-hairline border-line bg-surface-raised p-3 lg:col-span-5">
          <div className="aspect-8/5 rounded-xl bg-background p-4">
            <TopicArt topicId={topic.id} category={topic.category} glyph={topic.glyph} />
          </div>
          <figcaption className="px-3 pt-3">
            <h2 className="sr-only">How it scales</h2>
            {/* A row each, so a long value (O((V + E) log V)) keeps to one line. */}
            <dl className="flex flex-col divide-y divide-line">
              {topic.complexity.map((item) => (
                <div key={item.label} className="flex items-baseline justify-between gap-6 py-2.5">
                  <dt className="text-body-sm text-ink-2">{item.label}</dt>
                  <dd className="text-right font-mono text-value font-medium text-ink tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </figcaption>
        </figure>
      </header>
      <PinnedSection id="chapters" title="Chapters" aside={<ChapterCount topic={topic} />}>
        <ChapterList topic={topic} />
      </PinnedSection>
      {reference?.tabs.map((tab) => (
        <PinnedSection key={tab.id} id={`reference-${tab.id}`} title={tab.title}>
          <div className="max-w-prose">
            <ReferenceBlocks blocks={tab.blocks} level="h3" />
          </div>
        </PinnedSection>
      ))}
    </div>
  );
}
