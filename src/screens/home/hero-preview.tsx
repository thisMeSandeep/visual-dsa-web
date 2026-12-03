'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { IconButton } from '@/components/icon-button';
import { RichText } from '@/components/rich-text';
import { config } from '@/config';
import { captionText } from '@/content/captions';
import { getTopicMeta } from '@/content/registry';
import { getLesson } from '@/hooks/use-lesson';
import { useMounted } from '@/hooks/use-mounted';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { Visualization } from '@/viz/visualization';

const { topicId, chapterId, stepMs, restMs } = config.home.preview;

/** The featured chapter's steps: from its first step up to the next chapter's. */
function chapterSteps() {
  const lesson = getLesson(topicId);
  const index = lesson?.chapters.findIndex((chapter) => chapter.id === chapterId) ?? -1;
  if (!lesson || index < 0) return [];
  const start = lesson.chapters[index]!.firstStep;
  const end = lesson.chapters[index + 1]?.firstStep ?? lesson.steps.length;
  return lesson.steps.slice(start, end);
}

/**
 * Home's hero picture: a real lesson chapter playing on a loop, with its captions. It holds
 * still under reduced motion, and a button pauses it (WCAG 2.2.2). Drawn after mount; the frame
 * keeps its size before then, so nothing shifts.
 */
export function HeroPreview() {
  const mounted = useMounted();
  const reduced = useReducedMotion();
  const [steps] = useState(chapterSteps);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const playing = mounted && !reduced && !paused && steps.length > 1;
  const last = index === steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex(last ? 0 : index + 1), last ? restMs : stepMs);
    return () => clearTimeout(timer);
  }, [playing, index, last]);

  const step = steps[index];
  const topic = getTopicMeta(topicId);
  const chapter = topic?.chapters.find((item) => item.id === chapterId);
  return (
    <figure className="flex flex-col overflow-hidden rounded-xl border-hairline border-line bg-surface-raised">
      <figcaption className="flex items-center justify-between gap-4 border-b-hairline border-line px-4 py-2.5">
        <span className="truncate text-label text-muted">
          <span className="font-medium text-ink">{topic?.title}</span> · {chapter?.title}
        </span>
        <Link
          href={`/topic/${topicId}/learn?chapter=${chapterId}`}
          className="shrink-0 rounded-sm text-label font-medium text-primary hover:underline"
        >
          Open this lesson
        </Link>
      </figcaption>
      <div className="aspect-16/10 bg-background">
        {mounted && step ? <Visualization scene={step.scene} label={step.a11y} /> : null}
      </div>
      <div className="flex items-start gap-3 border-t-hairline border-line py-3 pr-2 pl-4">
        <p className="line-clamp-3 h-17 flex-1 text-body-sm text-ink-2">
          {mounted && step ? <RichText text={captionText(step.caption)} /> : null}
        </p>
        {mounted && !reduced ? (
          <IconButton
            label={paused ? 'Play the preview' : 'Pause the preview'}
            icon={paused ? 'play' : 'pause'}
            onClick={() => setPaused(!paused)}
          />
        ) : null}
      </div>
    </figure>
  );
}
