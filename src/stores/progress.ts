/**
 * Learning progress (F-1001, F-104, F-706), saved in the browser's localStorage (docs/tech-stack.md §9). Keyed by
 * topic, chapter, practice set and question id, never by step index, so editing content doesn't
 * break saved progress. Bookmarks and the streak arrive with their features.
 *
 * Adding a field with a `.catch()` default needs no version bump: older saves simply get the
 * default. Renaming, removing or changing the meaning of a field does.
 */
import { z } from 'zod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { config } from '@/config';

import { localJSONStorage, requestPersistentStorage } from './storage';

const PositionSchema = z.object({
  chapterId: z.string(),
  offset: z.number().int().nonnegative(),
});

/** A finished quiz: correct answers last time and at best, out of `total`. */
const QuizScoreSchema = z.object({
  last: z.number().int().nonnegative(),
  best: z.number().int().nonnegative(),
  total: z.number().int().positive(),
});

const TopicProgressSchema = z.object({
  /** Chapter ids the learner has finished. */
  completedChapters: z.array(z.string()).catch([]),
  /** Where the learner last was in the lesson: a chapter and the step within it. */
  last: PositionSchema.optional().catch(undefined),
  /** The topic quiz: correct answers last time and at best, out of `total`. */
  quiz: QuizScoreSchema.optional().catch(undefined),
});

/**
 * A question answered wrongly, waiting on the revise list until it's answered right. `quizId` is
 * the quiz it was asked in: a topic's id, or a practice set's (Spot the pattern), whose questions
 * come from many topics. Saves before version 2 named it `topicId`, and always held a topic.
 */
const ReviseItemSchema = z.union([
  z.object({ quizId: z.string(), questionId: z.string() }),
  z
    .object({ topicId: z.string(), questionId: z.string() })
    .transform(({ topicId, questionId }) => ({ quizId: topicId, questionId })),
]);

const ProgressSchema = z
  .object({
    topics: z.record(z.string(), TopicProgressSchema).catch({}),
    /** The topic whose lesson was open most recently. */
    lastTopicId: z.string().optional().catch(undefined),
    /** Questions to revise, oldest first (F-706). */
    revise: z.array(ReviseItemSchema).catch([]),
    /** Each practice set's score (Spot the pattern), by set id. Topic quizzes keep theirs in `topics`. */
    sets: z.record(z.string(), QuizScoreSchema).catch({}),
  })
  .catch({ topics: {}, revise: [], sets: {} });

export type TopicProgress = z.infer<typeof TopicProgressSchema>;
export type ProgressValues = z.infer<typeof ProgressSchema>;
export type SavedPosition = z.infer<typeof PositionSchema>;
export type ReviseItem = z.infer<typeof ReviseItemSchema>;
export type QuizScore = z.infer<typeof QuizScoreSchema>;

export const EMPTY_PROGRESS: ProgressValues = { topics: {}, revise: [], sets: {} };
const EMPTY_TOPIC: TopicProgress = { completedChapters: [] };

/** Saved progress as the app can use it: invalid parts dropped, never a crash. */
export function parseProgress(saved: unknown): ProgressValues {
  return ProgressSchema.parse(saved ?? {});
}

export type ProgressState = ProgressValues & {
  /** Records where the learner is in a topic's lesson, and makes it the topic to continue. */
  savePosition: (topicId: string, position: SavedPosition) => void;
  completeChapter: (topicId: string, chapterId: string) => void;
  /**
   * A wrong answer goes on the revise list; a right one takes it off. `quizId` is the quiz it was
   * asked in: a topic, or a practice set.
   */
  recordAnswer: (quizId: string, questionId: string, correct: boolean) => void;
  /** Saves a finished topic quiz's score, keeping the best. */
  recordQuizScore: (topicId: string, correct: number, total: number) => void;
  /** Saves a finished practice set's score, keeping the best. */
  recordSetScore: (setId: string, correct: number, total: number) => void;
  /** Settings' "Clear all progress": back to a first visit. Settings are kept. */
  clearProgress: () => void;
};

const sameQuestion = (a: ReviseItem, b: ReviseItem) =>
  a.quizId === b.quizId && a.questionId === b.questionId;

const nextScore = (previous: QuizScore | undefined, correct: number, total: number) => ({
  last: correct,
  best: Math.max(correct, previous?.best ?? 0),
  total,
});

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => {
      const updateTopic = (topicId: string, change: (topic: TopicProgress) => TopicProgress) =>
        set((state) => ({
          topics: { ...state.topics, [topicId]: change(state.topics[topicId] ?? EMPTY_TOPIC) },
        }));

      return {
        ...EMPTY_PROGRESS,
        savePosition: (topicId, position) => {
          const { last } = get().topics[topicId] ?? EMPTY_TOPIC;
          // Each step lands here; skip the save when nothing changed.
          if (
            get().lastTopicId === topicId &&
            last?.chapterId === position.chapterId &&
            last.offset === position.offset
          ) {
            return;
          }
          updateTopic(topicId, (topic) => ({ ...topic, last: position }));
          set({ lastTopicId: topicId });
        },
        completeChapter: (topicId, chapterId) => {
          if ((get().topics[topicId] ?? EMPTY_TOPIC).completedChapters.includes(chapterId)) return;
          const first = Object.values(get().topics).every(
            (topic) => topic.completedChapters.length === 0,
          );
          updateTopic(topicId, (topic) => ({
            ...topic,
            completedChapters: [...topic.completedChapters, chapterId],
          }));
          // Now there's something worth keeping: ask the browser not to evict it (tech-stack §9.3).
          if (first) void requestPersistentStorage();
        },
        recordAnswer: (quizId, questionId, correct) => {
          const item = { quizId, questionId };
          const listed = get().revise.some((other) => sameQuestion(other, item));
          if (correct && listed) {
            set({ revise: get().revise.filter((other) => !sameQuestion(other, item)) });
          } else if (!correct && !listed) {
            set({ revise: [...get().revise, item] });
          }
        },
        // Replaces the state (keeping the actions): a merge would leave `lastTopicId` behind.
        clearProgress: () =>
          set(({ lastTopicId: _last, ...state }) => ({ ...state, ...EMPTY_PROGRESS }), true),
        recordQuizScore: (topicId, correct, total) =>
          updateTopic(topicId, (topic) => ({
            ...topic,
            quiz: nextScore(topic.quiz, correct, total),
          })),
        recordSetScore: (setId, correct, total) =>
          set((state) => ({
            sets: { ...state.sets, [setId]: nextScore(state.sets[setId], correct, total) },
          })),
      };
    },
    {
      name: config.storage.keys.progress,
      version: config.storage.versions.progress,
      storage: localJSONStorage,
      partialize: ({ topics, lastTopicId, revise, sets }) => ({
        topics,
        lastTopicId,
        revise,
        sets,
      }),
      // Version 1 named a revise item's quiz `topicId`; parsing reads either name.
      migrate: (saved) => parseProgress(saved),
      merge: (saved, current) => ({ ...current, ...parseProgress(saved) }),
    },
  ),
);
