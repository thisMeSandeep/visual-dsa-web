import { ReferenceSheet } from '@/components/reference-sheet';
import { StatStrip } from '@/components/stat-strip';
import { TopicArt } from '@/components/topic-art';
import { CATEGORY_TEXT_CLASS, TopicGlyph } from '@/components/topic-glyph';
import { TOPIC_REFERENCES } from '@/content/registry';
import { CATEGORY_LABELS, type TopicMeta } from '@/content/schema';

import { ChapterList, TopicActions } from './topic-progress';

/**
 * The topic page (F-102): what it is, how it scales, where to start, and the full reference
 * sheet. Prerendered; only the actions and the chapter marks depend on saved progress.
 * Wide screens put the reference beside the rest, as a document to read alongside.
 */
export function TopicScreen({ topic }: { topic: TopicMeta }) {
  const reference = TOPIC_REFERENCES[topic.id as keyof typeof TOPIC_REFERENCES];
  return (
    <div className="mx-auto grid max-w-content gap-12 px-6 py-8 md:py-12 lg:grid-cols-12 lg:gap-16">
      <div className="flex flex-col gap-8 lg:col-span-5">
        <div className="aspect-8/5 rounded-xl border-hairline border-line bg-surface p-4">
          <TopicArt topicId={topic.id} category={topic.category} glyph={topic.glyph} />
        </div>
        <header className="flex flex-col gap-3">
          <p
            className={`flex items-center gap-2 text-label font-medium ${CATEGORY_TEXT_CLASS[topic.category]}`}
          >
            <TopicGlyph glyph={topic.glyph} category={topic.category} size="sm" />
            {CATEGORY_LABELS[topic.category]}
          </p>
          <h1 className="text-display font-bold">{topic.title}</h1>
          <p className="text-body text-ink-2">{topic.summary}</p>
        </header>
        <TopicActions topic={topic} />
        <section aria-labelledby="scales" className="flex flex-col gap-3">
          <h2 id="scales" className="text-headline font-bold">
            How it scales
          </h2>
          <StatStrip items={topic.complexity} />
        </section>
        <ChapterList topic={topic} />
      </div>
      {reference ? (
        <section aria-labelledby="reference" className="flex flex-col gap-6 lg:col-span-7">
          <h2 id="reference" className="text-label font-medium text-muted">
            Reference
          </h2>
          <ReferenceSheet reference={reference} />
        </section>
      ) : null}
    </div>
  );
}
