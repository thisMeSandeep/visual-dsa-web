import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { TooltipProvider } from '@/components/tooltip';
import { answerOf, choicesOf } from '@/content/quiz';
import { getTopicMeta, TOPIC_QUIZZES } from '@/content/registry';
import { EMPTY_PROGRESS, useProgress } from '@/stores/progress';

import { PracticeScreen } from '../practice-hub/practice-screen';
import { ReviseScreen } from './revise-screen';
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
      { topicId: 'stack', questionId: questions[0]!.id },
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
