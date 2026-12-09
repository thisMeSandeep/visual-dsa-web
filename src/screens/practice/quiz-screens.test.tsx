import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { TooltipProvider } from '@/components/tooltip';
import { answerOf, choicesOf } from '@/content/quiz';
import { PRACTICE_SETS } from '@/content/practice-sets';
import { getTopicMeta, TOPIC_QUIZZES } from '@/content/registry';
import { EMPTY_PROGRESS, useProgress } from '@/stores/progress';

import { PracticeScreen } from '../practice-hub/practice-screen';
import { ReviseScreen } from './revise-screen';
import { SetQuizScreen } from './set-quiz-screen';
import { TopicQuizScreen } from './topic-quiz-screen';

const topic = getTopicMeta('stack')!;
const questions = TOPIC_QUIZZES.stack!.questions;

const ui = (node: React.ReactNode) => render(<TooltipProvider>{node}</TooltipProvider>);
/** The 1-based key of an answer to the question on screen: the right one or a wrong one. */
function keyFor(index: number, right: boolean): string {
  const question = questions[index]!;
  const choices = choicesOf(question);
  const answer = answerOf(question);
  const at = choices.findIndex((choice) => (choice.id === answer) === right);
  return String(at + 1);
}
const press = (key: string) => act(() => void fireEvent.keyDown(window, { key }));

describe('quizzes', () => {
  beforeEach(() => useProgress.setState({ ...EMPTY_PROGRESS, lastTopicId: undefined }));

  it('picks with number keys, explains, links to the chapter and continues with Enter', () => {
    ui(<TopicQuizScreen topic={topic} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(questions[0]!.prompt);
    press(keyFor(0, false));
    expect(screen.getByText('Not quite')).toBeDefined();
    expect(useProgress.getState().revise).toEqual([
      { quizId: 'stack', questionId: questions[0]!.id },
    ]);
    expect(screen.getByRole('link', { name: 'See in lesson' }).getAttribute('href')).toBe(
      `/topic/stack/learn?chapter=${questions[0]!.chapterId}`,
    );
    // Continue takes focus; Enter from anywhere else on the page continues too.
    expect(document.activeElement?.textContent).toBe('Continue');
    (document.activeElement as HTMLElement).blur();
    press('Enter');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(questions[1]!.prompt);
  });

  it('saves the score at the end and lists what was missed', () => {
    ui(<TopicQuizScreen topic={topic} />);
    questions.forEach((_, index) => {
      press(keyFor(index, index !== 0));
      fireEvent.click(screen.getByRole('button', { name: /Continue|See results/ }));
    });
    expect(screen.getByText(`${questions.length - 1} / ${questions.length}`)).toBeDefined();
    expect(screen.getByRole('heading', { name: 'On your revise list' })).toBeDefined();
    expect(useProgress.getState().topics.stack?.quiz).toMatchObject({
      best: questions.length - 1,
      total: questions.length,
    });
  });

  it('revise takes a question off the list when it’s answered right', () => {
    useProgress.getState().recordAnswer('stack', questions[2]!.id, false);
    ui(<ReviseScreen />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(questions[2]!.prompt);
    press(keyFor(2, true));
    expect(useProgress.getState().revise).toEqual([]);
  });

  it('suggests revising first on the Practice page', () => {
    useProgress.getState().recordAnswer('stack', questions[0]!.id, false);
    ui(<PracticeScreen />);
    expect(screen.getByRole('heading', { name: 'Revise 1 missed question' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Start revising' }).getAttribute('href')).toBe(
      '/revise',
    );
  });
});

describe('practice sets', () => {
  const set = PRACTICE_SETS['spot-the-pattern'];
  const keyIn = (index: number, right: boolean) => {
    const question = set.questions[index]!;
    const answer = answerOf(question);
    return String(choicesOf(question).findIndex((choice) => (choice.id === answer) === right) + 1);
  };

  beforeEach(() => useProgress.setState({ ...EMPTY_PROGRESS, lastTopicId: undefined }));

  it('files a miss under the set, and opens the lesson of the topic the question names', () => {
    const [first] = set.questions;
    ui(<SetQuizScreen set={set} />);
    expect(screen.getByText(/^Spot the pattern, /)).toBeDefined();
    press(keyIn(0, false));
    expect(useProgress.getState().revise).toEqual([
      { quizId: 'spot-the-pattern', questionId: first!.id },
    ]);
    expect(screen.getByRole('link', { name: 'See in lesson' }).getAttribute('href')).toBe(
      `/topic/${first!.topicId}/learn?chapter=${first!.chapterId}`,
    );
  });

  it('saves the set’s score apart from the topics', () => {
    ui(<SetQuizScreen set={set} />);
    set.questions.forEach((_, index) => {
      press(keyIn(index, index !== 0));
      fireEvent.click(screen.getByRole('button', { name: /Continue|See results/ }));
    });
    const total = set.questions.length;
    expect(useProgress.getState().sets['spot-the-pattern']).toEqual({
      last: total - 1,
      best: total - 1,
      total,
    });
    expect(useProgress.getState().topics).toEqual({});
  });

  it('asks a missed set question again in Revise, and Practice names the set', () => {
    const index = 3;
    const question = set.questions[index]!;
    useProgress.getState().recordAnswer('spot-the-pattern', question.id, false);
    const { unmount } = ui(<ReviseScreen />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(question.prompt);
    press(keyIn(index, true));
    expect(screen.getByRole('link', { name: 'See in lesson' }).getAttribute('href')).toBe(
      `/topic/${question.topicId}/learn?chapter=${question.chapterId}`,
    );
    expect(useProgress.getState().revise).toEqual([]);
    unmount();

    useProgress.getState().recordAnswer('spot-the-pattern', question.id, false);
    ui(<PracticeScreen />);
    expect(screen.getByText('From Spot the pattern.')).toBeDefined();
    expect(screen.getByRole('link', { name: 'Start spotting' }).getAttribute('href')).toBe(
      '/practice/spot-the-pattern',
    );
  });
});
