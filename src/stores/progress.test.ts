import { describe, it, expect, beforeEach, vi } from 'vitest';

import { config } from '@/config';

import { EMPTY_PROGRESS, parseProgress, useProgress } from './progress';

describe('progress store', () => {
  beforeEach(() => localStorage.clear());

  it('starts empty', () => {
    expect(parseProgress(undefined)).toEqual(EMPTY_PROGRESS);
  });

  it('clears everything, including the topic to continue, and asks to keep data after a first chapter', async () => {
    const persist = vi.fn(async () => true);
    vi.stubGlobal('navigator', { storage: { persisted: async () => false, persist } });
    const { completeChapter, savePosition, clearProgress } = useProgress.getState();
    clearProgress();
    savePosition('stack', { chapterId: 'lifo', offset: 1 });
    completeChapter('stack', 'lifo');
    completeChapter('stack', 'push-pop-peek');
    await vi.waitFor(() => expect(persist).toHaveBeenCalledOnce());
    clearProgress();
    const { topics, revise, sets, lastTopicId } = useProgress.getState();
    expect({ topics, revise, sets, lastTopicId }).toEqual({
      ...EMPTY_PROGRESS,
      lastTopicId: undefined,
    });
    expect(typeof useProgress.getState().completeChapter).toBe('function');
    vi.unstubAllGlobals();
  });

  it('loads saved progress on launch', async () => {
    const topics = {
      stack: { completedChapters: ['lifo'], last: { chapterId: 'push-pop-peek', offset: 3 } },
    };
    localStorage.setItem(
      config.storage.keys.progress,
      JSON.stringify({ state: { topics }, version: config.storage.versions.progress }),
    );
    vi.resetModules();
    const fresh = await import('./progress');
    expect(fresh.useProgress.getState().topics).toEqual(topics);
  });

  it('drops the invalid parts of a save', () => {
    expect(
      parseProgress({
        topics: {
          stack: { completedChapters: 'lifo', last: { chapterId: 'lifo', offset: -1 } },
          queue: { completedChapters: ['fifo'] },
        },
      }),
    ).toEqual({
      topics: {
        stack: { completedChapters: [], last: undefined },
        queue: { completedChapters: ['fifo'] },
      },
      revise: [],
      sets: {},
    });
    expect(parseProgress({ topics: 'all' })).toEqual(EMPTY_PROGRESS);
  });

  it('loads a version 1 save, whose revise items name a topic rather than a quiz', async () => {
    const topics = { stack: { completedChapters: ['lifo'], quiz: { last: 6, best: 7, total: 9 } } };
    localStorage.setItem(
      config.storage.keys.progress,
      JSON.stringify({
        state: {
          topics,
          lastTopicId: 'stack',
          revise: [
            { topicId: 'stack', questionId: 'pop-returns' },
            { topicId: 'queue', questionId: 'fifo-order' },
          ],
        },
        version: 1,
      }),
    );
    vi.resetModules();
    const fresh = await import('./progress');
    const { revise, sets, lastTopicId } = fresh.useProgress.getState();
    expect(fresh.useProgress.getState().topics).toEqual(topics);
    expect({ revise, sets, lastTopicId }).toEqual({
      revise: [
        { quizId: 'stack', questionId: 'pop-returns' },
        { quizId: 'queue', questionId: 'fifo-order' },
      ],
      sets: {},
      lastTopicId: 'stack',
    });
  });
});

describe('progress actions', () => {
  beforeEach(() => useProgress.setState({ ...EMPTY_PROGRESS, lastTopicId: undefined }));

  it('saves the position and remembers the topic to continue', async () => {
    useProgress.getState().savePosition('stack', { chapterId: 'lifo', offset: 3 });
    expect(useProgress.getState()).toMatchObject({
      lastTopicId: 'stack',
      topics: { stack: { completedChapters: [], last: { chapterId: 'lifo', offset: 3 } } },
    });
    await Promise.resolve();
    expect(JSON.parse(localStorage.getItem(config.storage.keys.progress) ?? '{}').state).toEqual({
      lastTopicId: 'stack',
      topics: { stack: { completedChapters: [], last: { chapterId: 'lifo', offset: 3 } } },
      revise: [],
      sets: {},
    });
  });

  it('skips the save when the position has not changed', () => {
    const { savePosition } = useProgress.getState();
    savePosition('stack', { chapterId: 'lifo', offset: 3 });
    const before = useProgress.getState().topics;
    savePosition('stack', { chapterId: 'lifo', offset: 3 });
    expect(useProgress.getState().topics).toBe(before);
  });

  it('completes each chapter once, keeping the position', () => {
    const { savePosition, completeChapter } = useProgress.getState();
    savePosition('stack', { chapterId: 'lifo', offset: 7 });
    completeChapter('stack', 'lifo');
    completeChapter('stack', 'lifo');
    completeChapter('queue', 'fifo');
    expect(useProgress.getState().topics).toEqual({
      stack: { completedChapters: ['lifo'], last: { chapterId: 'lifo', offset: 7 } },
      queue: { completedChapters: ['fifo'] },
    });
    expect(useProgress.getState().lastTopicId).toBe('stack');
  });

  it('puts a wrong answer on the revise list once, and takes it off when answered right', () => {
    const { recordAnswer } = useProgress.getState();
    recordAnswer('stack', 'pop-returns', false);
    recordAnswer('stack', 'pop-returns', false);
    recordAnswer('stack', 'push-cost', true);
    recordAnswer('spot-the-pattern', 'pop-returns', false);
    expect(useProgress.getState().revise).toEqual([
      { quizId: 'stack', questionId: 'pop-returns' },
      { quizId: 'spot-the-pattern', questionId: 'pop-returns' },
    ]);

    recordAnswer('stack', 'pop-returns', true);
    expect(useProgress.getState().revise).toEqual([
      { quizId: 'spot-the-pattern', questionId: 'pop-returns' },
    ]);
  });

  it('saves a quiz score, keeping the best', () => {
    const { recordQuizScore } = useProgress.getState();
    recordQuizScore('stack', 7, 10);
    recordQuizScore('stack', 5, 10);
    expect(useProgress.getState().topics.stack?.quiz).toEqual({ last: 5, best: 7, total: 10 });
  });

  it('saves a practice set’s score apart from the topics, keeping the best', () => {
    const { recordSetScore } = useProgress.getState();
    recordSetScore('spot-the-pattern', 20, 32);
    recordSetScore('spot-the-pattern', 25, 32);
    recordSetScore('spot-the-pattern', 22, 32);
    expect(useProgress.getState().sets).toEqual({
      'spot-the-pattern': { last: 22, best: 25, total: 32 },
    });
    expect(useProgress.getState().topics).toEqual({});
  });
});
