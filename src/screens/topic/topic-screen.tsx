import { ReferenceSheet } from '@/components/reference-sheet';
import { StatStrip } from '@/components/stat-strip';
import { TopicArt } from '@/components/topic-art';
import { CATEGORY_TEXT_CLASS, TopicGlyph } from '@/components/topic-glyph';
import { TOPIC_REFERENCES } from '@/content/registry';
import { CATEGORY_LABELS, type TopicMeta } from '@/content/schema';

import { ChapterList, TopicActions } from './topic-progress';

/**
 * The topic page (F-102). A header says what the topic is and how to begin (Start, Sandbox,
 * Practice), its drawing beside it on wide screens. Below, the reference sheet is the main column
 * and the chapters and "How it scales" sit in a sidebar that stays in view; on a phone the
 * chapters come first. Prerendered; only the actions and chapter marks depend on saved progress.
 */
export function TopicScreen({ topic }: { topic: TopicMeta }) {
  const reference = TOPIC_REFERENCES[topic.id as keyof typeof TOPIC_REFERENCES];
  return (
    <div className="mx-auto flex max-w-content flex-col gap-12 px-6 py-10 sm:px-10 md:gap-16 md:py-14">
      <header className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex flex-col gap-3">
            <p
              className={`flex items-center gap-2 text-label font-medium ${CATEGORY_TEXT_CLASS[topic.category]}`}
            >
              <TopicGlyph glyph={topic.glyph} category={topic.category} size="sm" />
              {CATEGORY_LABELS[topic.category]}
            </p>
            <h1 className="text-display text-balance md:text-hero">{topic.title}</h1>
            <p className="max-w-prose text-body text-pretty text-ink-2 md:text-caption">
              {topic.summary}
            </p>
          </div>
          <TopicActions topic={topic} />
        </div>
        <div className="aspect-8/5 rounded-xl border-hairline border-line bg-surface p-4 lg:col-span-5">
          <TopicArt topicId={topic.id} category={topic.category} glyph={topic.glyph} />
        </div>
      </header>
      <div className="grid gap-12 border-t-hairline border-line pt-10 md:pt-14 lg:grid-cols-12 lg:gap-16">
        <aside className="flex flex-col gap-10 lg:sticky lg:top-24 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:self-start">
          <ChapterList topic={topic} />
          <section aria-labelledby="scales" className="flex flex-col gap-3">
            <h2 id="scales" className="text-headline">
              How it scales
            </h2>
            <StatStrip items={topic.complexity} />
          </section>
        </aside>
        {reference ? (
          <section
            aria-label="Reference"
            className="min-w-0 lg:col-span-8 lg:col-start-1 lg:row-start-1"
          >
            <ReferenceSheet reference={reference} />
          </section>
        ) : null}
      </div>
    </div>
  );
}
