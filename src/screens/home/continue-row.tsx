'use client';

import Link from 'next/link';

import { ProgressBar } from '@/components/progress-bar';
import { TopicArt } from '@/components/topic-art';
import { CATEGORY_SOFT_CLASS } from '@/components/topic-glyph';
import { config } from '@/config';
import { TOPICS } from '@/content/registry';
import type { TopicMeta } from '@/content/schema';
import { useMounted } from '@/hooks/use-mounted';
import { savedChapter, savedStatus } from '@/hooks/use-topic-status';
import { useProgress } from '@/stores/progress';
import { chapterCount } from '@/utils/format';

type Item =
  | { kind: 'continue'; topic: TopicMeta; done: number; total: number; line: string }
  | { kind: 'next'; topic: TopicMeta };

/**
 * "Pick up where you left off": the topics a returning learner has started (the one open most
 * recently first, then in curriculum order, up to config.home.continueMax), then the next
 * untouched ones. Nothing for a first visit, and
 * nothing before hydration, since progress lives in the browser.
 */
export function ContinueRow() {
  const mounted = useMounted();
  const saved = useProgress((state) => state.topics);
  const lastTopicId = useProgress((state) => state.lastTopicId);
  if (!mounted) return null;

  const started: Item[] = [];
  const fresh: Item[] = [];
  let anyDone = false;
  for (const topic of TOPICS) {
    const status = savedStatus(topic, saved[topic.id]);
    if (status.kind === 'done') {
      anyDone = true;
    } else if (status.done > 0 || status.current) {
      const at = savedChapter(topic, saved[topic.id]);
      started.push({
        kind: 'continue',
        topic,
        done: status.done,
        total: status.total,
        line: at ? `Chapter ${at.index + 1}: ${at.chapter.title}` : chapterCount(status.total),
      });
    } else {
      fresh.push({ kind: 'next', topic });
    }
  }
  if (started.length === 0 && !anyDone) return null;
  // The lesson open most recently comes first.
  started.sort((a, b) => Number(b.topic.id === lastTopicId) - Number(a.topic.id === lastTopicId));
  const items = [...started, ...fresh].slice(0, config.home.continueMax);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="continue" className="flex flex-col gap-5">
      <h2 id="continue" className="text-headline">
        {started.length > 0 ? 'Pick up where you left off' : 'Up next'}
      </h2>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {items.map((item) => (
          <li key={item.topic.id} className="min-w-0">
            <ContinueCard item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ContinueCard({ item }: { item: Item }) {
  const { topic } = item;
  const resume = item.kind === 'continue';
  return (
    <Link
      href={resume ? `/topic/${topic.id}/learn` : `/topic/${topic.id}`}
      aria-label={
        resume
          ? `Continue ${topic.title}, ${item.done} of ${item.total} chapters done`
          : `Up next: ${topic.title}`
      }
      className="flex h-full items-center gap-4 rounded-xl border-hairline border-line bg-surface-raised p-3 transition duration-press hover:-translate-y-0.5 hover:border-line-strong"
    >
      <div
        className={`aspect-8/5 w-28 shrink-0 rounded-lg p-1.5 ${CATEGORY_SOFT_CLASS[topic.category]}`}
      >
        <TopicArt topicId={topic.id} category={topic.category} glyph={topic.glyph} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-body font-bold">{topic.title}</span>
        {resume ? (
          <>
            <span className="truncate text-label text-muted">{item.line}</span>
            <span className="flex items-center gap-2 pt-1.5">
              <ProgressBar value={item.done / item.total} className="flex-1" />
              <span className="font-mono text-index text-muted tabular-nums">
                {item.done}/{item.total}
              </span>
            </span>
          </>
        ) : (
          <span className="text-label text-primary">
            Up next · {chapterCount(topic.chapters.length)}
          </span>
        )}
      </div>
    </Link>
  );
}
