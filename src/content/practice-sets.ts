/**
 * Practice sets (PT-10): quizzes that aren't one topic's, each with its own route
 * (/practice/<id>), Practice card and saved score. Spot the pattern is the first. Also the
 * lookups that take any quiz id, a topic's or a set's, as the revise list stores them.
 */
import { spotThePattern } from './patterns/spot-the-pattern';
import { getTopicMeta, isTopicId, TOPIC_QUIZZES } from './registry';
import type { PracticeSet, Question } from './schema';

export const PRACTICE_SET_IDS = ['spot-the-pattern'] as const;
export type PracticeSetId = (typeof PRACTICE_SET_IDS)[number];

export const PRACTICE_SETS: Record<PracticeSetId, PracticeSet> = {
  'spot-the-pattern': spotThePattern,
};

export function isPracticeSetId(value: string): value is PracticeSetId {
  return (PRACTICE_SET_IDS as readonly string[]).includes(value);
}

export const getPracticeSet = (id: string): PracticeSet | undefined =>
  isPracticeSetId(id) ? PRACTICE_SETS[id] : undefined;

export function practiceSetStaticParams(): { setId: PracticeSetId }[] {
  return PRACTICE_SET_IDS.map((setId) => ({ setId }));
}

/** Where a practice set is taken. */
export const practiceSetHref = (id: string) => `/practice/${id}`;

/** A question from any quiz: a topic's, or a practice set's. */
export function findQuestion(quizId: string, questionId: string): Question | undefined {
  const questions = isTopicId(quizId)
    ? TOPIC_QUIZZES[quizId]?.questions
    : getPracticeSet(quizId)?.questions;
  return questions?.find((question) => question.id === questionId);
}

/** How a quiz is named: its topic's title, or the set's. */
export const quizTitle = (quizId: string): string | undefined =>
  getTopicMeta(quizId)?.title ?? getPracticeSet(quizId)?.title;
