import { describe, it, expect } from 'vitest';
import { nextUp } from './next-up';

const quiz = (topicId: string, score?: { best: number; total: number }) => ({
  topicId,
  questions: 10,
  score,
});

describe('nextUp', () => {
  it('suggests revising missed questions first, naming each quiz once', () => {
    expect(
      nextUp(
        [
          { quizId: 'stack' },
          { quizId: 'spot-the-pattern' },
          { quizId: 'queue' },
          { quizId: 'stack' },
        ],
        [quiz('stack')],
      ),
    ).toEqual({ kind: 'revise', count: 4, quizIds: ['stack', 'spot-the-pattern', 'queue'] });
  });

  it('then the first quiz not tried, in Home order', () => {
    expect(
      nextUp([], [quiz('big-o', { best: 9, total: 9 }), quiz('array'), quiz('stack')]),
    ).toEqual({ kind: 'try', topicId: 'array', questions: 10 });
  });

  it('then the lowest score as a share of its quiz, ignoring perfect ones', () => {
    expect(
      nextUp(
        [],
        [
          quiz('big-o', { best: 9, total: 9 }),
          quiz('array', { best: 6, total: 9 }),
          quiz('stack', { best: 6, total: 10 }),
        ],
      ),
    ).toEqual({ kind: 'improve', topicId: 'stack', best: 6, total: 10 });
  });

  it('says so when every quiz is perfect', () => {
    expect(nextUp([], [quiz('stack', { best: 10, total: 10 })])).toEqual({ kind: 'all-perfect' });
  });
});
