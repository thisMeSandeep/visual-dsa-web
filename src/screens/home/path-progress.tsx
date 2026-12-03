'use client';

import { Icon } from '@/components/icon';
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

/**
 * A step's marker on the path: its number, a tick once every topic in it is done, the accent
 * while one is under way. Stays in view beside its step.
 */
export function StepMarker({ step, topics }: { step: number; topics: readonly TopicMeta[] }) {
  const state = useStepState(topics);
  const complete = state !== undefined && state.done === topics.length;
  const active = !complete && state !== undefined && (state.started > 0 || state.done > 0);
  const look = complete
    ? 'border-success bg-success-soft text-success-ink'
    : active
      ? 'border-primary bg-primary-soft text-primary'
      : 'border-line-strong text-muted';
  return (
    <span
      aria-hidden
      className="sticky top-24 z-10 flex size-9 items-center justify-center rounded-full bg-background"
    >
      <span
        className={`flex size-full items-center justify-center rounded-full border-control font-mono text-index font-bold tabular-nums ${look}`}
      >
        {complete ? <Icon name="done" size="xs" /> : step}
      </span>
    </span>
  );
}

/** Under a step's name: its topic count until begun, then a bar and "x of n topics done". */
export function StepProgress({ topics }: { topics: readonly TopicMeta[] }) {
  const state = useStepState(topics);
  const begun = state !== undefined && (state.chaptersDone > 0 || state.started > 0);
  if (!begun) return <p className="text-label text-muted">{plural(topics.length)}</p>;
  return (
    <div className="flex flex-col gap-2 pt-1">
      <ProgressBar value={state.chaptersDone / state.chapters} className="max-w-48" />
      <p className="text-label text-muted">
        {state.done} of {plural(topics.length)} done
      </p>
    </div>
  );
}
