'use client';

import { ProgressBar } from '@/components/progress-bar';
import type { TopicMeta } from '@/content/schema';
import { useMounted } from '@/hooks/use-mounted';
import { savedStatus } from '@/hooks/use-topic-status';
import { useProgress } from '@/stores/progress';

type StepState = { done: number; started: number; chapters: number; chaptersDone: number };

/** How far the learner is through one step of the path (a category), from saved progress. */
function useStepState(topics: readonly TopicMeta[]): StepState | undefined {
  const mounted = useMounted();
  const saved = useProgress((state) => state.topics);
  if (!mounted) return undefined;
  let done = 0;
  let started = 0;
  let chapters = 0;
  let chaptersDone = 0;
  for (const topic of topics) {
    const status = savedStatus(topic, saved[topic.id]);
    chapters += topic.chapters.length;
    if (status.kind === 'done') {
      done += 1;
      chaptersDone += topic.chapters.length;
    } else {
      chaptersDone += status.done;
      if (status.done > 0 || status.current) started += 1;
    }
  }
  return { done, started, chapters, chaptersDone };
}

const plural = (count: number) => `${count} ${count === 1 ? 'topic' : 'topics'}`;

/** Beside a step's name: its topic count until begun, then a bar and "x of n topics done". */
export function StepProgress({ topics }: { topics: readonly TopicMeta[] }) {
  const state = useStepState(topics);
  const begun = state !== undefined && (state.chaptersDone > 0 || state.started > 0);
  if (!begun) return <p className="shrink-0 text-label text-muted">{plural(topics.length)}</p>;
  return (
    <div className="flex w-full items-center gap-3">
      <ProgressBar value={state.chaptersDone / state.chapters} className="max-w-32 flex-1" />
      <p className="shrink-0 text-label whitespace-nowrap text-muted">
        {state.done} of {plural(topics.length)} done
      </p>
    </div>
  );
}
