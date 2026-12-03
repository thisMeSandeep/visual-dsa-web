'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Icon } from '@/components/icon';
import { TileRow } from '@/components/tile-row';
import { config } from '@/config';
import { captionSegments } from '@/content/captions';
import { getTopicMeta } from '@/content/registry';
import { useMounted } from '@/hooks/use-mounted';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

import { bubbleFrames, type BubbleFrame } from './bubble-trace';

const { topicId, chapterId, values, stepMs, restMs } = config.home.preview;
const FRAMES = bubbleFrames(values);

/**
 * A tile's look: being compared (bright glass, a white edge and a halo), in its final place
 * (solid white), or waiting (frosted glass).
 */
function tileClass(frame: BubbleFrame, position: number): string {
  if (frame.compare?.includes(position))
    return 'glass border-on-image bg-glass-strong text-on-image ring-4 ring-glass-strong';
  if (position >= frame.sortedFrom)
    return 'border-on-image bg-on-image text-on-image-ink text-shadow-none';
  return 'glass border-glass-line text-on-image';
}

/**
 * Home's hero picture: a bubble sort playing on a loop over the meadow, tiles swapping places
 * with a caption for every step. It holds still under reduced motion, a button pauses it
 * (WCAG 2.2.2), and "Open this lesson" goes to the real lesson.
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

  const frame = FRAMES[index]!;
  const topic = getTopicMeta(topicId);
  const chapter = topic?.chapters.find((item) => item.id === chapterId);
  return (
    <div className="relative isolate flex flex-col gap-5 text-on-image text-shadow-on-image">
      <div aria-hidden className="hero-shade absolute -inset-x-6 -inset-y-8 -z-10" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-label">
        <p>
          <span className="font-bold text-on-image">{topic?.title}</span> · {chapter?.title}
        </p>
        <Link
          href={`/topic/${topicId}/learn?chapter=${chapterId}`}
          className="flex items-center gap-1 rounded-sm font-medium text-on-image hover:underline focus-visible:outline-on-image"
        >
          Open this lesson
          <Icon name="go" size="xs" />
        </Link>
      </div>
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
            <li key={position} className="text-center font-mono text-index">
              {position}
            </li>
          ))}
        </ol>
      </div>
      <div className="flex items-start gap-3 border-t-hairline border-glass-line pt-4">
        <p className="line-clamp-3 h-17 flex-1 text-body-sm text-on-image">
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
        {mounted && !reduced ? (
          <button
            type="button"
            aria-label={paused ? 'Play the bubble sort' : 'Pause the bubble sort'}
            onClick={() => setPaused(!paused)}
            className="pressable glass flex size-11 shrink-0 items-center justify-center rounded-full border-hairline border-glass-line text-on-image focus-visible:outline-on-image"
          >
            <Icon name={paused ? 'play' : 'pause'} size="sm" weight="fill" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** A caption without its `**` marks, for the screen-reader label. */
const plain = (caption: string) => caption.replaceAll('**', '');
