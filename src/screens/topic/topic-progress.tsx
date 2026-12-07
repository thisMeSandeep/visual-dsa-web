'use client';

import Link from 'next/link';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { ProgressBar } from '@/components/progress-bar';
import type { TopicMeta } from '@/content/schema';
import { useMounted } from '@/hooks/use-mounted';
import { savedChapter, savedStatus } from '@/hooks/use-topic-status';
import { useProgress } from '@/stores/progress';

/** Saved progress for one topic, or nothing until hydration (the prerender has none). */
function useSavedTopic(topicId: string) {
  const mounted = useMounted();
  const saved = useProgress((state) => state.topics[topicId]);
  return mounted ? saved : undefined;
}

/**
 * Start, Continue or Review (F-104) beside Sandbox and Practice, one row of pills, with a line
 * saying where the first leads. The line keeps its height, so nothing moves when saved progress
 * arrives after load.
 */
export function TopicActions({ topic }: { topic: TopicMeta }) {
  const saved = useSavedTopic(topic.id);
  const status = savedStatus(topic, saved);
  const current = savedChapter(topic, saved);
  const learn = `/topic/${topic.id}/learn`;
  const first = topic.chapters[0]!;

  const primary =
    status.kind === 'done'
      ? {
          label: 'Review',
          href: `${learn}?chapter=${first.id}`,
          line: 'You’ve finished every chapter.',
        }
      : current
        ? {
            label: 'Continue',
            href: learn,
            line: `Chapter ${current.index + 1} of ${topic.chapters.length}: ${current.chapter.title}`,
          }
        : { label: 'Start', href: learn, line: `Starts with ${first.title}` };

  return (
    <div className="flex flex-col gap-3">
      {/* A phone: the main action full width, the other two side by side under it. */}
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        <Button
          label={primary.label}
          icon="play"
          iconWeight="fill"
          size="lg"
          href={primary.href}
          className="col-span-2"
        />
        <Button
          label="Sandbox"
          icon="sandbox"
          variant="secondary"
          size="lg"
          href={`/topic/${topic.id}/play`}
        />
        <Button
          label="Practice"
          icon="practice"
          variant="secondary"
          size="lg"
          href={`/topic/${topic.id}/practice`}
        />
      </div>
      <p className="min-h-5 text-label text-muted">{primary.line}</p>
    </div>
  );
}

/**
 * Under the Chapters heading: how many there are and, once any is done, how many, with a bar.
 * Keeps its height, so nothing moves when saved progress arrives after load.
 */
export function ChapterCount({ topic }: { topic: TopicMeta }) {
  const saved = useSavedTopic(topic.id);
  const total = topic.chapters.length;
  const done = topic.chapters.filter((chapter) =>
    saved?.completedChapters.includes(chapter.id),
  ).length;
  return (
    <div className="flex w-full items-center gap-3">
      {done > 0 ? (
        <>
          <ProgressBar
            value={done / total}
            tone={done === total ? 'success' : 'primary'}
            className="max-w-32 flex-1"
          />
          <p className="text-label whitespace-nowrap text-muted">
            {done} of {total} done
          </p>
        </>
      ) : (
        <p className="text-label text-muted">{total} chapters</p>
      )}
    </div>
  );
}

/**
 * The chapters, each row opening the lesson at that chapter, with done and current marks. Two
 * columns from md, read down the first and then the second.
 */
export function ChapterList({ topic }: { topic: TopicMeta }) {
  const saved = useSavedTopic(topic.id);
  const completed = saved?.completedChapters ?? [];
  const current = savedChapter(topic, saved)?.chapter.id;

  return (
    <ol aria-labelledby="chapters" className="gap-x-8 md:columns-2">
      {topic.chapters.map((chapter, index) => {
        const isDone = completed.includes(chapter.id);
        const isCurrent = chapter.id === current;
        return (
          <li key={chapter.id} className="break-inside-avoid border-b-hairline border-line">
            <Link
              href={`/topic/${topic.id}/learn?chapter=${chapter.id}`}
              aria-current={isCurrent ? 'step' : undefined}
              className="tint flex min-h-touch items-center gap-3 rounded-sm px-2 py-3 text-body"
            >
              <span className="w-6 shrink-0 font-mono text-index text-muted tabular-nums">
                {index + 1}
              </span>
              <span className={`flex-1 ${isCurrent ? 'font-bold text-primary' : 'text-ink'}`}>
                {chapter.title}
              </span>
              <span className="flex size-5 shrink-0 items-center justify-center">
                {isDone ? <Icon name="done" size="xs" tone="success" label="Done" /> : null}
                {!isDone && isCurrent ? (
                  <Icon name="play" size="xs" weight="fill" tone="primary" label="In progress" />
                ) : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
