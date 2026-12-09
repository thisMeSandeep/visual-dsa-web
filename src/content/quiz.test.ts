import { describe, it, expect } from 'vitest';
import { answerOf, choicesOf, isCorrect } from './quiz';
import { cheatSheet } from './patterns/cheat-sheet';
import { PRACTICE_SETS } from './practice-sets';
import { TOPIC_METAS, TOPIC_QUIZZES } from './registry';
import type { PracticeSet, Question, Quiz } from './schema';
import { validateCheatSheet, validatePracticeSets, validateQuizzes } from './validate';

const stack = TOPIC_QUIZZES.stack!;
const byId = (id: string) => stack.questions.find((question) => question.id === id)!;

describe('quiz helpers', () => {
  it('offers True and False for true/false questions, and the options otherwise', () => {
    expect(choicesOf(byId('peek-removes')).map((c) => c.text)).toEqual(['True', 'False']);
    expect(choicesOf(byId('push-cost')).map((c) => c.text)).toEqual([
      'O(1)',
      'O(log n)',
      'O(n)',
      'O(n²)',
    ]);
  });

  it('checks answers', () => {
    expect(answerOf(byId('peek-removes'))).toBe('false');
    expect(isCorrect(byId('peek-removes'), 'false')).toBe(true);
    expect(isCorrect(byId('pop-returns'), 'two')).toBe(true);
    expect(isCorrect(byId('pop-returns'), 'seven')).toBe(false);
  });
});

describe('quiz validation', () => {
  const issues = (quizzes: Record<string, unknown>) =>
    validateQuizzes(quizzes, TOPIC_METAS).map((issue) => `${issue.path}: ${issue.message}`);

  it('accepts every registered quiz, and the Stack quiz has at least 8 questions', () => {
    expect(issues(TOPIC_QUIZZES)).toEqual([]);
    expect(stack.questions.length).toBeGreaterThanOrEqual(8);
  });

  it('reports a quiz under the wrong topic, and a chapter the topic does not have', () => {
    expect(issues({ queue: stack })).toEqual([
      'topicId: Registered as "queue" but its topicId is "stack"',
    ]);
    const question: Question = { ...byId('peek-removes'), chapterId: 'heapify' };
    const quiz: Quiz = { topicId: 'stack', questions: [question] };
    expect(issues({ stack: quiz })).toEqual([
      'questions.0.chapterId: No chapter "heapify" in this topic',
    ]);
  });
});

describe('practice sets and the cheat sheet', () => {
  const set = PRACTICE_SETS['spot-the-pattern'];
  const issues = (sets: Record<string, unknown>) =>
    validatePracticeSets(sets, TOPIC_METAS).map((issue) => `${issue.path}: ${issue.message}`);
  const withQuestion = (change: Partial<Question>): PracticeSet => ({
    ...set,
    questions: [{ ...set.questions[0]!, ...change } as Question],
  });

  it('accepts Spot the pattern: 30 or more questions, every pattern topic and six algorithms', () => {
    expect(issues(PRACTICE_SETS)).toEqual([]);
    expect(set.questions.length).toBeGreaterThanOrEqual(30);
    const linked = new Set(set.questions.map((question) => question.topicId));
    const patterns = Object.values(TOPIC_METAS).filter((meta) => meta.category === 'patterns');
    const algorithms = [
      'binary-search',
      'breadth-first-search',
      'depth-first-search',
      'topological-sort',
      'dijkstra',
      'dynamic-programming',
    ];
    for (const id of [...patterns.map((meta) => meta.id), ...algorithms]) {
      expect(linked, id).toContain(id);
    }
  });

  it('gives every question four approaches, and never the same topic twice in a row', () => {
    for (const question of set.questions) {
      expect(question.kind === 'multiple-choice' && question.options.length).toBe(4);
    }
    set.questions.slice(1).forEach((question, index) => {
      expect(question.topicId, question.id).not.toBe(set.questions[index]!.topicId);
    });
  });

  it('reports a question with no topic, an unknown topic or chapter, and a topic’s id', () => {
    expect(issues({ 'spot-the-pattern': withQuestion({ topicId: undefined }) })).toEqual([
      'questions.0.topicId: Name the topic "See in lesson" opens',
    ]);
    expect(issues({ 'spot-the-pattern': withQuestion({ topicId: 'no-such-topic' }) })).toEqual([
      'questions.0.topicId: No topic "no-such-topic"',
    ]);
    expect(issues({ 'spot-the-pattern': withQuestion({ chapterId: 'heapify' }) })).toEqual([
      `questions.0.chapterId: No chapter "heapify" in "${set.questions[0]!.topicId}"`,
    ]);
    expect(issues({ stack: { ...set, id: 'stack' } })).toEqual(['id: A topic already has this id']);
  });

  it('checks the topic a topic quiz question names', () => {
    const question: Question = { ...byId('peek-removes'), topicId: 'queue', chapterId: 'lifo' };
    expect(
      validateQuizzes({ stack: { topicId: 'stack', questions: [question] } }, TOPIC_METAS).map(
        (issue) => issue.message,
      ),
    ).toEqual(['No chapter "lifo" in "queue"']);
  });

  it('accepts the cheat sheet, and reports a row whose topic does not exist', () => {
    expect(validateCheatSheet(cheatSheet, TOPIC_METAS)).toEqual([]);
    const broken = [{ ...cheatSheet[0]!, rows: [{ clue: 'x', topicId: 'nope', cost: 'O(1)' }] }];
    expect(validateCheatSheet(broken, TOPIC_METAS).map((issue) => issue.message)).toEqual([
      'No topic "nope"',
    ]);
  });
});
