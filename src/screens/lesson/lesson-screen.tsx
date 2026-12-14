'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import { IconButton } from '@/components/icon-button';
import { RichText } from '@/components/rich-text';
import { Scrubber } from '@/components/scrubber';
import { config } from '@/config';
import { captionSegments, captionText } from '@/content/captions';
import { CODE_SAMPLES, getCodeSample } from '@/content/code';
import type { TopicMeta } from '@/content/schema';
import { isChapterEnd, positionAt, startIndex as openingIndex } from '@/engine/lesson/position';
import { chapterAt, type CompiledLesson } from '@/engine/lesson/types';
import { adjacentSpeed } from '@/engine/player/machine';
import type { ShortcutId } from '@/config/shortcuts';
import { useHotkeys } from '@/hooks/use-hotkeys';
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
import { CodePanel } from '@/viz/code-panel';
import { InlineLegend } from '@/viz/inline-legend';
import { OperationCounters } from '@/viz/operation-counters';
import { Visualization } from '@/viz/visualization';

import { ChapterLine } from './chapter-line';
import { ChapterPanel } from './chapter-panel';
import { LegendDialog } from './legend-dialog';
import { ReferenceDialog } from './reference-dialog';
import { ShortcutsDialog } from './shortcuts-dialog';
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

const keys = config.shortcuts;
/** The shortcuts the lesson has so far, as the shortcuts dialog lists them. */
const LESSON_SHORTCUTS: readonly ShortcutId[] = [
  'playPause',
  'prev',
  'next',
  'first',
  'last',
  'slower',
  'faster',
  'chapters',
  'code',
  'reference',
  'legend',
  'help',
];

/** Caption text without its `**bold**` markers, for screen readers. */
const plainCaption = (text: string) =>
  captionSegments(text)
    .map((segment) => segment.text)
    .join('');

/** This page's URL opened at `step` (1-based), the chapter shortcut dropped. */
function stepUrl(step: number): URL {
  const url = new URL(window.location.href);
  url.searchParams.delete('chapter');
  url.searchParams.set('step', String(step));
  return url;
}

/** Copies a link to `step`; `result` shows the done tick or the failure for a moment. */
function useCopyLink(step: number) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), config.player.copiedMs);
    return () => clearTimeout(timer);
  }, [result]);
  const copy = () => {
    navigator.clipboard.writeText(stepUrl(step).href).then(
      () => setResult('copied'),
      () => setResult('failed'),
    );
  };
  return { copy, result };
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
  const codeOpen = useSettings((state) => state.codePanelOpen);
  const setCodeOpen = useSettings((state) => state.setCodePanelOpen);
  const language = useSettings((state) => state.codeLanguage);
  const setLanguage = useSettings((state) => state.setCodeLanguage);
  const hasCode = CODE_SAMPLES[topic.id] !== undefined;
  const sample = getCodeSample(topic.id, language);
  const showCode = codeOpen && sample !== undefined;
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
  const chapterNumber = chapter ? lesson.chapters.indexOf(chapter) + 1 : 0;
  const chapterStarting = chapter !== undefined && chapter.firstStep === index;
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const link = useCopyLink(index + 1);
  const changeSpeed = (next: number) => {
    actions.setSpeed(next);
    setDefaultSpeed(next);
  };
  useHotkeys({
    prev: actions.prev,
    next: actions.next,
    playPause: () => (player.getState().status === 'playing' ? actions.pause() : actions.play()),
    slower: () => changeSpeed(adjacentSpeed(player.getState().speed, -1)),
    faster: () => changeSpeed(adjacentSpeed(player.getState().speed, 1)),
    first: () => actions.seek(0),
    last: () => actions.seek(lesson.steps.length - 1),
    chapters: () => setChaptersOpen(true),
    ...(hasCode ? { code: () => setCodeOpen(!useSettings.getState().codePanelOpen) } : {}),
    reference: () => setReferenceOpen(true),
    legend: () => setLegendOpen(true),
    help: () => setShortcutsOpen(true),
  });
  const swipe = useSwipeSteps({ enabled: !zoomed, onNext: actions.next, onPrev: actions.prev });

  // Each step: save the position (resume, F-104) and complete the chapter on its last step.
  useEffect(() => {
    const position = positionAt(lesson, index);
    if (!position) return;
    const { savePosition, completeChapter } = useProgress.getState();
    savePosition(topic.id, position);
    if (isChapterEnd(lesson, index)) completeChapter(topic.id, position.chapterId);
  }, [index, lesson, topic.id]);

  // Mirror the step into the URL so a reload opens here, once stepping settles: Safari throws
  // after 100 history.replaceState calls in 10 seconds, which a held arrow key reaches.
  useEffect(() => {
    const write = () => window.history.replaceState(null, '', stepUrl(index + 1));
    const timer = setTimeout(write, config.player.urlSyncMs);
    return () => clearTimeout(timer);
  }, [index]);

  const playing = status === 'playing';
  const ended = status === 'ended';

  return (
    <div className="flex h-dvh flex-col bg-background text-ink">
      <LessonTopBar
        topic={topic}
        chapterTitle={chapter?.title ?? ''}
        player={{
          speed,
          onSpeed: changeSpeed,
          chaptersOpen,
          onChapters: () => setChaptersOpen(true),
          copied: link.result === 'copied',
          onCopyLink: link.copy,
          onShortcuts: () => setShortcutsOpen(true),
          onReference: () => setReferenceOpen(true),
          ...(hasCode ? { code: { open: showCode, onToggle: () => setCodeOpen(!codeOpen) } } : {}),
        }}
      />
      <main className="flex min-h-0 flex-1 flex-col gap-3 px-3 pt-3 pb-safe-bottom md:px-6">
        {/* The code panel sits beside the canvas from md up and under it on a phone, and the
            canvas resizes as it opens (Plan.md §4.1). */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {/* Above the canvas, never over it: this operation's counters (F-902) on the left,
                the states on screen (F-306) on the right. When both don't fit (a phone, a long
                legend), the legend wraps onto its own line rather than covering the counters. */}
            <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2">
              {step ? (
                <>
                  <OperationCounters
                    counters={step.counters}
                    previous={lesson.steps[index - 1]?.counters}
                    className="flex-1"
                  />
                  <InlineLegend
                    scene={step.scene}
                    onOpen={() => setLegendOpen(true)}
                    shortcut={keys.legend.label}
                  />
                </>
              ) : null}
            </div>
            <div
              {...swipe()}
              className="relative min-h-0 min-w-0 flex-1 touch-pan-y overflow-hidden rounded-xl bg-surface"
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
            {/* The chapter, then the step's caption, centred under the drawing it describes. Three
                lines are kept for the caption, so the canvas doesn't resize between steps. */}
            <div className="mx-auto flex w-full max-w-prose flex-col items-center gap-1 px-2">
              {chapter ? (
                <ChapterLine
                  chapter={chapter}
                  number={chapterNumber}
                  count={lesson.chapters.length}
                  starting={chapterStarting}
                />
              ) : null}
              <p className="flex min-h-21 items-center justify-center text-center text-body text-balance text-ink-2 md:text-caption">
                <span>{step ? <RichText text={captionText(step.caption)} /> : null}</span>
              </p>
            </div>
          </div>
          {sample ? (
            <section
              aria-label="Code"
              inert={!showCode}
              className={`dock-transition min-h-0 min-w-0 overflow-hidden ${
                showCode
                  ? 'mt-3 basis-1/2 md:mt-0 md:ml-4 md:basis-code-medium lg:basis-code-wide'
                  : 'basis-0'
              }`}
            >
              <CodePanel
                sample={sample}
                language={language}
                onLanguageChange={setLanguage}
                lineId={step?.codeLine}
                vars={step?.vars}
                previousVars={lesson.steps[index - 1]?.vars}
              />
            </section>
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
          <div className="flex items-center justify-center gap-4">
            <IconButton
              label="Previous step"
              shortcut={keys.prev.label}
              icon="step-back"
              variant="step"
              disabled={!canBack}
              onClick={actions.prev}
            />
            <IconButton
              label={playing ? 'Pause' : ended ? 'Replay' : 'Play'}
              icon={playing ? 'pause' : ended ? 'reset' : 'play'}
              variant="play"
              shortcut={keys.playPause.label}
              disabled={status === 'awaiting-input'}
              onClick={playing ? actions.pause : actions.play}
            />
            <IconButton
              label="Next step"
              shortcut={keys.next.label}
              icon="step-forward"
              variant="step"
              disabled={!canForward}
              onClick={actions.next}
            />
          </div>
        </div>
      </main>
      {/* Read after each step: what the caption says, then what the drawing shows. */}
      <p aria-live="polite" aria-atomic className="sr-only">
        {step
          ? `${chapter && chapterStarting ? `New chapter, ${chapterNumber} of ${lesson.chapters.length}: ${chapter.title}. ` : ''}${plainCaption(captionText(step.caption))} ${step.a11y}`
          : ''}
      </p>
      <p role="status" className="sr-only">
        {link.result === 'copied'
          ? 'Link to this step copied.'
          : link.result === 'failed'
            ? 'Couldn’t copy the link. Copy it from the address bar instead.'
            : ''}
      </p>
      <ReferenceDialog topic={topic} open={referenceOpen} onOpenChange={setReferenceOpen} />
      <LegendDialog open={legendOpen} onOpenChange={setLegendOpen} />
      <ShortcutsDialog
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
        available={LESSON_SHORTCUTS}
      />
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
