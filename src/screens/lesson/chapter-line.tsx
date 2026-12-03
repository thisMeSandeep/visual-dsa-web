import type { LessonChapter } from '@/engine/lesson/types';

export type ChapterLineProps = {
  chapter: LessonChapter;
  /** 1-based, and how many chapters the lesson has. */
  number: number;
  count: number;
  /** The step shown is the chapter's first: the line says a new chapter has begun. */
  starting: boolean;
};

/**
 * The line over the caption that says which chapter the learner is in. Quiet on most steps; on a
 * chapter's first step it becomes an orange "New chapter" pill, so stepping or playing across a
 * chapter boundary is never silent. The line keeps one height, so the canvas doesn't resize.
 */
export function ChapterLine({ chapter, number, count, starting }: ChapterLineProps) {
  const place = `${number} of ${count}`;
  return (
    <p className="flex min-h-6 max-w-full items-center justify-center text-overline font-medium whitespace-nowrap uppercase">
      {starting ? (
        <span
          key={chapter.id}
          className="inline-flex min-w-0 animate-fade-in items-center gap-2 rounded-full bg-signal-soft px-2.5 py-1 text-signal-ink"
        >
          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-signal" />
          {/* One line at every width: a long title is cut short, never wrapped. */}
          <span className="truncate">
            New chapter · {place} · {chapter.title}
          </span>
        </span>
      ) : (
        <span className="truncate text-muted">
          Chapter {place} · {chapter.title}
        </span>
      )}
    </p>
  );
}
