'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import { IconButton } from '@/components/icon-button';
import { RichText } from '@/components/rich-text';
import { Scrubber } from '@/components/scrubber';
import { captionText } from '@/content/captions';
import type { TopicMeta } from '@/content/schema';
import { isChapterEnd, positionAt, startIndex as openingIndex } from '@/engine/lesson/position';
import { chapterAt, type CompiledLesson } from '@/engine/lesson/types';
import { getLesson } from '@/hooks/use-lesson';
import { useMounted } from '@/hooks/use-mounted';
import { useProgress } from '@/stores/progress';
import { useSettings } from '@/stores/settings';
import {
  playerActions,
  useCanGoBack,
  useCanGoForward,
  useCurrentStep,
  usePlayer,
  usePlayerSpeed,
  usePlayerStatus,
  useStepIndex,
  useStepNumber,
  useTotalSteps,
} from '@/stores/use-player';
import { Visualization } from '@/viz/visualization';

import { ChapterPanel } from './chapter-panel';
import { LessonTopBar } from './top-bar';
import { useSwipeSteps } from './use-swipe-steps';

/**
 * The lesson player (F-201–F-203, F-205, F-209, F-401–F-403, F-104; Plan.md §4.1). It depends on
 * the URL and on progress saved in this browser, so it renders only in the browser: the
 * prerendered page shows the top bar while it loads.
 */
export function LessonScreen({ topic }: { topic: TopicMeta }) {
  const lesson = getLesson(topic.id);
  const mounted = useMounted();
  const shell = (note?: string) => (
    <div className="flex h-dvh flex-col bg-background text-ink">
      <LessonTopBar topic={topic} chapterTitle="" />
      {note ? <p className="p-6 text-body text-ink-2">{note}</p> : null}
    </div>
  );
  if (!lesson) return shell('This lesson isn’t written yet.');
  // Saved progress decides the opening step, so the server (and the first client render) show
  // only the shell; the dev server renders search params on the server too.
  if (!mounted) return shell();
  return (
    <Suspense fallback={shell()}>
      <LessonPlayer topic={topic} lesson={lesson} />
    </Suspense>
  );
}

/** `?step=` (1-based) and `?chapter=` from the URL, then the saved position (startIndex). */
function useOpeningIndex(topic: TopicMeta, lesson: CompiledLesson) {
  const params = useSearchParams();
  const [index] = useState(() => {
    const step = params.get('step');
    const chapterId = params.get('chapter');
    const saved = useProgress.getState().topics[topic.id]?.last;
    return openingIndex(lesson, {
      ...(step === null ? {} : { step: Number(step) }),
      ...(chapterId === null ? {} : { chapterId }),
      ...(saved ? { saved } : {}),
    });
  });
  return index;
}

function LessonPlayer({ topic, lesson }: { topic: TopicMeta; lesson: CompiledLesson }) {
  const startIndex = useOpeningIndex(topic, lesson);
  const defaultSpeed = useSettings((state) => state.defaultSpeed);
  const setDefaultSpeed = useSettings((state) => state.setDefaultSpeed);
  const showScrubber = useSettings((state) => state.showScrubber);
  const player = usePlayer(lesson.steps, startIndex, defaultSpeed);
  const actions = playerActions(player);
  const step = useCurrentStep(player);
  const status = usePlayerStatus(player);
  const speed = usePlayerSpeed(player);
  const index = useStepIndex(player);
  const number = useStepNumber(player);
  const total = useTotalSteps(player);
  const canBack = useCanGoBack(player);
  const canForward = useCanGoForward(player);
  const chapter = chapterAt(lesson, index);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const swipe = useSwipeSteps({ enabled: !zoomed, onNext: actions.next, onPrev: actions.prev });

  // Each step: save the position (resume, F-104), complete the chapter on its last step, and
  // mirror the step into the URL so a reload or a shared link opens here.
  useEffect(() => {
    const position = positionAt(lesson, index);
    if (!position) return;
    const { savePosition, completeChapter } = useProgress.getState();
    savePosition(topic.id, position);
    if (isChapterEnd(lesson, index)) completeChapter(topic.id, position.chapterId);
    const url = new URL(window.location.href);
    url.searchParams.delete('chapter');
    url.searchParams.set('step', String(index + 1));
    window.history.replaceState(null, '', url);
  }, [index, lesson, topic.id]);

  const playing = status === 'playing';
  const ended = status === 'ended';

  return (
    <div className="flex h-dvh flex-col bg-background text-ink">
      <LessonTopBar
        topic={topic}
        chapterTitle={chapter?.title ?? ''}
        player={{
          speed,
          onSpeed: (next) => {
            actions.setSpeed(next);
            setDefaultSpeed(next);
          },
          chaptersOpen,
          onChapters: () => setChaptersOpen(true),
        }}
      />
      <main className="flex min-h-0 flex-1 flex-col gap-3 px-3 pt-3 pb-safe-bottom md:px-6">
        <div
          {...swipe()}
          className="relative min-h-0 flex-1 touch-pan-y overflow-hidden rounded-xl bg-surface"
        >
          {step ? (
            <Visualization
              scene={step.scene}
              speed={speed}
              label={step.a11y}
              onZoomChange={setZoomed}
              onRestart={() => actions.seek(chapter?.firstStep ?? 0)}
            />
          ) : null}
        </div>
        <div className="mx-auto flex w-full max-w-content flex-col gap-2">
          {/* Above the controls from md up; at the bottom on a phone. */}
          <div className="order-last flex items-center gap-4 md:order-first">
            {showScrubber ? (
              <Scrubber current={number} total={total} onSeek={actions.seek} className="flex-1" />
            ) : (
              <span className="flex-1" />
            )}
            <span className="font-mono text-index text-muted tabular-nums" aria-hidden>
              {number} / {total}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 md:flex-nowrap">
            {/* A phone puts the caption on its own line above the buttons. Two lines are kept
                for it, so the buttons don't jump between steps. */}
            <p className="order-first flex min-h-14 basis-full items-center justify-center text-center text-body text-ink-2 md:order-none md:basis-0 md:flex-1 md:justify-start md:text-left">
              <span>{step ? <RichText text={captionText(step.caption)} /> : null}</span>
            </p>
            <IconButton
              label="Previous step"
              icon="step-back"
              variant="step"
              disabled={!canBack}
              onClick={actions.prev}
              className="md:order-first"
            />
            <IconButton
              label={playing ? 'Pause' : ended ? 'Replay' : 'Play'}
              icon={playing ? 'pause' : ended ? 'reset' : 'play'}
              variant="play"
              disabled={status === 'awaiting-input'}
              onClick={playing ? actions.pause : actions.play}
              className="md:order-first md:-ml-1"
            />
            <IconButton
              label="Next step"
              icon="step-forward"
              variant="step"
              disabled={!canForward}
              onClick={actions.next}
            />
          </div>
        </div>
      </main>
      <ChapterPanel
        topic={topic}
        chapters={lesson.chapters}
        open={chaptersOpen}
        onOpenChange={setChaptersOpen}
        currentId={chapter?.id}
        onPick={(picked) => {
          actions.seek(picked.firstStep);
          setChaptersOpen(false);
        }}
      />
    </div>
  );
}
