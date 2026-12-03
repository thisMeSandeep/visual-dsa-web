'use client';

import { Icon } from '@/components/icon';
import { SidePanel } from '@/components/dialog';
import type { TopicMeta } from '@/content/schema';
import type { LessonChapter } from '@/engine/lesson/types';
import { useProgress } from '@/stores/progress';

const NONE: readonly string[] = [];

export type ChapterPanelProps = {
  topic: TopicMeta;
  chapters: readonly LessonChapter[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The chapter on screen now. */
  currentId: string | undefined;
  onPick: (chapter: LessonChapter) => void;
};

/**
 * The lesson's chapters (F-203), sliding in from the right; full screen on a phone. Each row
 * says whether the chapter is done, and which one is on screen. Picking one jumps to its start.
 */
export function ChapterPanel({
  topic,
  chapters,
  open,
  onOpenChange,
  currentId,
  onPick,
}: ChapterPanelProps) {
  const completed = useProgress((state) => state.topics[topic.id]?.completedChapters ?? NONE);
  return (
    <SidePanel open={open} onOpenChange={onOpenChange} title="Chapters">
      <ol className="flex flex-col border-t-hairline border-line">
        {chapters.map((chapter) => {
          // Numbered as on the topic page, so "chapter 6" means the same thing everywhere.
          const number = topic.chapters.findIndex((c) => c.id === chapter.id) + 1;
          const isCurrent = chapter.id === currentId;
          const isDone = completed.includes(chapter.id);
          return (
            <li key={chapter.id} className="border-b-hairline border-line">
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => onPick(chapter)}
                className="tint flex min-h-touch w-full items-center gap-3 px-2 py-2.5 text-left text-body"
              >
                <span className="w-6 shrink-0 font-mono text-index text-muted tabular-nums">
                  {number}
                </span>
                <span className={`flex-1 ${isCurrent ? 'font-bold text-primary' : 'text-ink'}`}>
                  {chapter.title}
                </span>
                <span className="flex size-5 shrink-0 items-center justify-center">
                  {isDone ? <Icon name="done" size="xs" tone="success" label="Done" /> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </SidePanel>
  );
}
