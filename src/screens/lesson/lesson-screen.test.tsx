import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TooltipProvider } from '@/components/tooltip';
import { config } from '@/config';
import { getTopicMeta, TOPIC_REFERENCES } from '@/content/registry';
import { getLesson } from '@/hooks/use-lesson';
import { EMPTY_PROGRESS, useProgress } from '@/stores/progress';

import { LessonScreen } from './lesson-screen';

let search = '';
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(search) }));
// The canvas has its own tests; here it only names the step.
vi.mock('@/viz/visualization', () => ({
  Visualization: ({ label }: { label: string }) => <div role="img" aria-label={label} />,
}));

const topic = getTopicMeta('stack')!;
const lesson = getLesson('stack')!;
const total = lesson.steps.length;

function open(query = '') {
  search = query;
  render(
    <TooltipProvider>
      <LessonScreen topic={topic} />
    </TooltipProvider>,
  );
}
const counter = () => screen.getByText(new RegExp(`^\\d+ / ${total}$`)).textContent;

describe('LessonScreen', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
    useProgress.setState({ ...EMPTY_PROGRESS, lastTopicId: undefined });
    window.history.replaceState(null, '', '/topic/stack/learn');
  });

  it('opens at ?step=, steps forward, and mirrors the step into the URL and progress', () => {
    open('step=3');
    expect(counter()).toBe(`3 / ${total}`);
    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
      expect(counter()).toBe(`4 / ${total}`);
      // The URL follows once stepping settles, not on every press (Safari rate-limits it).
      fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
      act(() => vi.advanceTimersByTime(config.player.urlSyncMs - 1));
      expect(window.location.search).toBe('');
      act(() => vi.advanceTimersByTime(1));
      expect(window.location.search).toBe('?step=5');
      fireEvent.click(screen.getByRole('button', { name: 'Previous step' }));
    } finally {
      vi.useRealTimers();
    }
    expect(useProgress.getState().topics.stack?.last).toEqual({
      chapterId: lesson.chapters[0]!.id,
      offset: 3,
    });
  });

  it('resumes at the saved position when the URL has none', () => {
    const chapter = lesson.chapters[1]!;
    useProgress.getState().savePosition('stack', { chapterId: chapter.id, offset: 1 });
    open();
    expect(counter()).toBe(`${chapter.firstStep + 2} / ${total}`);
  });

  it('jumps to a chapter picked in the chapters panel', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Chapters' }));
    const panel = screen.getByRole('dialog', { name: 'Chapters' });
    const chapter = lesson.chapters[2]!;
    fireEvent.click(within(panel).getByRole('button', { name: new RegExp(chapter.title) }));
    expect(counter()).toBe(`${chapter.firstStep + 1} / ${total}`);
  });

  it('completes a chapter on its last step', () => {
    const second = lesson.chapters[1]!;
    open(`step=${second.firstStep}`);
    expect(useProgress.getState().topics.stack?.completedChapters).toContain(
      lesson.chapters[0]!.id,
    );
  });

  it('says when a new chapter begins, then names the chapter quietly', () => {
    const second = lesson.chapters[1]!;
    const count = lesson.chapters.length;
    open(`step=${second.firstStep}`);
    expect(screen.getByText(`Chapter 1 of ${count} · ${lesson.chapters[0]!.title}`)).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByText(`New chapter · 2 of ${count} · ${second.title}`)).toBeDefined();
    expect(screen.getByText(new RegExp(`^New chapter, 2 of ${count}: `))).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByText(`Chapter 2 of ${count} · ${second.title}`)).toBeDefined();
  });

  it('opens the reference sheet with R and the legend with L; Escape closes them', async () => {
    open();
    fireEvent.keyDown(document.body, { key: 'r' });
    const reference = await screen.findByRole('dialog', { name: 'Stack reference' });
    for (const tab of TOPIC_REFERENCES.stack!.tabs) {
      expect(within(reference).getByRole('heading', { name: tab.title })).toBeDefined();
    }
    expect(within(reference).getByRole('heading', { name: 'How it scales' })).toBeDefined();
    fireEvent.keyDown(reference, { key: 'Escape' });
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.keyDown(document.body, { key: 'l' });
    const legend = await screen.findByRole('dialog', { name: 'Legend' });
    expect(within(legend).getByText('Look here')).toBeDefined();
    fireEvent.keyDown(legend, { key: 'Escape' });
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
