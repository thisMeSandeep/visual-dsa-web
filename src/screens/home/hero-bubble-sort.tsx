'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Icon } from '@/components/icon';
import type { IconName } from '@/components/icons';
import { TileRow } from '@/components/tile-row';
import { config } from '@/config';
import { captionSegments } from '@/content/captions';
import { getTopicMeta } from '@/content/registry';
import { useMounted } from '@/hooks/use-mounted';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

import { bubbleFrames, type BubbleFrame } from './bubble-trace';

const { topicId, chapterId, values, stepMs, restMs, swapSeconds } = config.home.preview;
const FRAMES = bubbleFrames(values);

/** The notes move and fade with the tiles' swap: the same length and curve (config). */
const NOTE_TRANSITION = ['left', 'opacity']
  .map(
    (property) =>
      `${property} ${swapSeconds}s cubic-bezier(${config.motion.canvas.moveEasing.join(',')})`,
  )
  .join(', ');

/**
 * Where the "comparing these two" note points at each step: the compared pair's shared edge, as a
 * share of the row's width. Between comparisons it stays at the last pair while it fades out.
 */
const NOTE_EDGES = (() => {
  const first = FRAMES.find((frame) => frame.compare)?.compare?.[0] ?? 0;
  let at = first;
  return FRAMES.map((frame) => {
    if (frame.compare) at = frame.compare[0];
    return `calc(${(at + 1) / frame.items.length} * 100%)`;
  });
})();

/**
 * A tile's look, in the canvas's own paint so the first screen teaches it: orange while being
 * compared, green once in its final place, ink on the sheet otherwise.
 */
function tileClass(frame: BubbleFrame, position: number): string {
  if (frame.compare?.includes(position)) return 'border-signal bg-signal-soft text-signal-ink';
  if (position >= frame.sortedFrom) return 'border-success bg-success-soft text-success-ink';
  return 'border-ink bg-surface-raised text-ink';
}

/**
 * Home's hero picture: a bubble sort playing on a loop on a sheet of paper, tiles swapping places
 * with a caption for every step and notes in the margin that follow the action ("comparing these
 * two", "sorted tail"). It holds still under reduced motion; pause and the step buttons work
 * either way (WCAG 2.2.2). "Open this lesson" goes to the real lesson.
 */
export function HeroBubbleSort() {
  const mounted = useMounted();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const playing = mounted && !reduced && !paused;
  const last = index === FRAMES.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex(last ? 0 : index + 1), last ? restMs : stepMs);
    return () => clearTimeout(timer);
  }, [playing, index, last]);

  /** Stepping by hand pauses the loop, so the step stays put to be read. */
  const step = (by: number) => {
    setPaused(true);
    setIndex((at) => (at + by + FRAMES.length) % FRAMES.length);
  };

  const frame = FRAMES[index]!;
  const topic = getTopicMeta(topicId);
  const chapter = topic?.chapters.find((item) => item.id === chapterId);
  const hasTail = frame.sortedFrom < frame.items.length;
  // Under reduced motion nothing plays: no pause button, and the step buttons show at every width.
  const canPlay = mounted && !reduced;
  const transition = canPlay ? NOTE_TRANSITION : 'none';
  return (
    <div className="rounded-sheet border-hairline border-line bg-surface-raised px-5 pt-5 pb-5 text-left sm:px-7 sm:pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-body-sm">
        <p>
          <span className="font-bold text-ink">{topic?.title}</span>
          <span className="ml-2 text-ink-2 max-sm:sr-only">{chapter?.title}</span>
        </p>
        <Link
          href={`/topic/${topicId}/learn?chapter=${chapterId}`}
          className="rounded-sm font-medium text-primary hover:underline"
        >
          Open this lesson
        </Link>
      </div>

      <div className="relative mx-auto w-full max-w-tile-row pt-18 pb-10 md:pb-12">
        {/* The notes are decoration: the caption below says the same, for every reader. */}
        <p
          aria-hidden
          style={{ left: NOTE_EDGES[index], transition }}
          className={`absolute top-1 flex -translate-x-1/2 flex-col items-center font-serif text-body whitespace-nowrap text-signal-ink italic sm:text-caption ${frame.compare ? 'opacity-100' : 'opacity-0'}`}
        >
          comparing these two
          <svg viewBox="0 0 24 34" className="h-9 w-6" fill="none" stroke="currentColor">
            <g strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 2c-4 11-1 21 9 28" />
              <path d="m9 31 7-1-1-7" />
            </g>
          </svg>
        </p>

        <div
          role="img"
          aria-label={`A row of six values being bubble sorted. ${plain(frame.caption)}`}
        >
          <TileRow
            items={frame.items}
            toneAt={(position) => tileClass(frame, position)}
            animate={mounted && !reduced}
          />
          <ol aria-hidden className="mt-2 grid grid-cols-6 gap-2 sm:gap-3">
            {frame.items.map((_, position) => (
              <li key={position} className="text-center font-mono text-index text-muted">
                {position}
              </li>
            ))}
          </ol>
        </div>

        <p
          aria-hidden
          style={{ transition }}
          className={`absolute right-0 bottom-0 flex items-start gap-1 font-serif text-body whitespace-nowrap text-success-ink italic sm:text-caption md:top-1/2 md:right-auto md:bottom-auto md:left-full md:ml-5 ${hasTail ? 'opacity-100' : 'opacity-0'}`}
        >
          <svg
            viewBox="0 0 44 30"
            className="hidden h-7 w-11 -translate-y-3 md:block"
            fill="none"
            stroke="currentColor"
          >
            <g strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M42 26C29 28 13 22 7 5" />
              <path d="m2 11 5-7 6 6" />
            </g>
          </svg>
          sorted tail
        </p>
      </div>

      <div className="flex items-center gap-4 border-t-hairline border-line pt-4">
        <p className="line-clamp-3 h-17 flex-1 text-body-sm text-ink sm:line-clamp-2 sm:h-13 sm:text-body">
          {captionSegments(frame.caption).map((segment, at) =>
            segment.bold ? (
              <strong key={at} className="font-bold">
                {segment.text}
              </strong>
            ) : (
              segment.text
            ),
          )}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <StepButton
            label="Previous step"
            icon="step-back"
            onClick={() => step(-1)}
            compact={canPlay}
          />
          {canPlay ? (
            <button
              type="button"
              aria-label={paused ? 'Play the bubble sort' : 'Pause the bubble sort'}
              onClick={() => setPaused(!paused)}
              className="pressable flex size-11 items-center justify-center rounded-full bg-ink text-background"
            >
              <Icon name={paused ? 'play' : 'pause'} size="xs" weight="fill" />
            </button>
          ) : null}
          <StepButton
            label="Next step"
            icon="step-forward"
            onClick={() => step(1)}
            compact={canPlay}
          />
        </div>
      </div>
    </div>
  );
}

/** Previous or next step. `compact`: hidden on a phone, where the loop and pause are enough. */
function StepButton({
  label,
  icon,
  onClick,
  compact,
}: {
  label: string;
  icon: IconName;
  onClick: () => void;
  compact: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`pressable tint flex size-11 items-center justify-center rounded-full border-hairline border-line-strong text-ink ${compact ? 'max-sm:hidden' : ''}`}
    >
      <Icon name={icon} size="xs" />
    </button>
  );
}

/** A caption without its `**` marks, for the screen-reader label. */
const plain = (caption: string) => caption.replaceAll('**', '');
