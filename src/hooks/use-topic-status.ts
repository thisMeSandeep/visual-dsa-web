/**
 * Topic status from saved progress alone, without compiling any lesson, so Home and the topic page
 * can show progress without shipping the lesson engine. use-topic-progress builds on it for
 * screens that need exact step positions.
 */
import { useMemo } from 'react';

import type { TopicMeta } from '@/content/schema';
import { useProgress, type TopicProgress as SavedProgress } from '@/stores/progress';

/** A topic's status line on cards and rows. */
export type TopicStatus =
  | { kind: 'done' }
  /** `current` marks the topic the learner is in the middle of. */
  | { kind: 'progress'; done: number; total: number; current?: boolean };

/** Done when every chapter is complete, otherwise "x of y" (ignoring ids the topic no longer has). */
export function statusOf(
  meta: TopicMeta,
  completed: readonly string[],
  started: boolean,
): TopicStatus {
  const total = meta.chapters.length;
  const done = meta.chapters.filter((chapter) => completed.includes(chapter.id)).length;
  if (done === total) return { kind: 'done' };
  return { kind: 'progress', done, total, current: started };
}

/** The saved chapter the learner is in, if it still exists. */
export function savedChapter(meta: TopicMeta, saved: SavedProgress | undefined) {
  const id = saved?.last?.chapterId;
  const index = meta.chapters.findIndex((chapter) => chapter.id === id);
  return index === -1 ? undefined : { index, chapter: meta.chapters[index]! };
}

/** A topic's status straight from saved progress. Same answer as topicStatus, far cheaper. */
export function savedStatus(meta: TopicMeta, saved: SavedProgress | undefined): TopicStatus {
  return statusOf(meta, saved?.completedChapters ?? [], savedChapter(meta, saved) !== undefined);
}

/** A topic card's status, from the progress store. */
export function useTopicStatus(meta: TopicMeta): TopicStatus {
  const saved = useProgress((state) => state.topics[meta.id]);
  return useMemo(() => savedStatus(meta, saved), [meta, saved]);
}
