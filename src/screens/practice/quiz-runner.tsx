'use client';

import { useState } from 'react';

import { Button } from '@/components/button';
import { FeedbackPanel } from '@/components/feedback-panel';
import { IconLink } from '@/components/icon-button';
import { OptionTile, type OptionLayout, type OptionState } from '@/components/option-tile';
import { SegmentedProgress } from '@/components/progress-bar';
import { config } from '@/config';
import {
  answerOf,
  choicesOf,
  isCorrect,
  QUESTION_KIND_LABELS,
  type QuizChoice,
} from '@/content/quiz';
import type { Question } from '@/content/schema';
import { useHotkeys } from '@/hooks/use-hotkeys';

import { answerQuestion, currentQuestion, nextQuestion, startQuiz } from './quiz-session';

/** A question and the topic it belongs to (a revise session mixes topics). */
export type QuizItem = { topicId: string; question: Question };

export type QuizRunnerProps = {
  /** Names the run above each question: the topic, or "Revise". */
  title: string;
  items: readonly QuizItem[];
  /** Where Close and Done go. */
  closeHref: string;
  /** Each answer as it's given, e.g. to update the revise list. */
  onAnswer: (item: QuizItem, correct: boolean) => void;
  /** The run is over. */
  onFinish?: (correct: number, total: number) => void;
};

/** The lesson at a question's chapter (F-705). */
export const lessonHref = ({ topicId, question }: QuizItem) =>
  `/topic/${topicId}/learn${question.chapterId ? `?chapter=${question.chapterId}` : ''}`;

/** Short answers are big tiles two to a row; anything longer is a list (config.practice). */
function layoutFor(question: Question, choices: readonly QuizChoice[]): OptionLayout {
  if (question.kind === 'true-false') return 'word';
  const short = choices.every(
    (choice) => choice.text.length <= config.practice.tileAnswerMaxLength,
  );
  return short ? 'value' : 'text';
}

function stateFor(question: Question, choice: string | undefined, option: string): OptionState {
  if (choice === undefined) return 'idle';
  if (option === answerOf(question)) return 'correct';
  return option === choice ? 'wrong' : 'faded';
}

/**
 * Runs a set of questions (F-701, F-704–F-706): segmented progress, the question with its
 * optional context, option tiles, then a feedback panel that explains the answer and links to
 * the lesson; a results view at the end. Number keys pick an answer and Enter continues.
 */
export function QuizRunner({ title, items, closeHref, onAnswer, onFinish }: QuizRunnerProps) {
  const questions = items.map((item) => item.question);
  const [session, setSession] = useState(() => startQuiz(questions));
  const question = currentQuestion(session);
  const item = items[session.index];
  const answered = session.choice !== undefined;
  const choices = question ? choicesOf(question) : [];

  const choose = (choiceId: string) => {
    if (!question || !item || answered) return;
    setSession(answerQuestion(session, choiceId));
    onAnswer(item, isCorrect(question, choiceId));
  };
  const next = () => {
    const after = nextQuestion(session);
    if (after.done && !session.done) onFinish?.(after.correct, questions.length);
    setSession(after);
  };
  useHotkeys({
    answer: (key) => {
      const choice = choices[Number(key) - 1];
      if (choice) choose(choice.id);
    },
    continue: () => {
      if (answered) next();
    },
  });

  if (session.done || !question || !item) {
    return (
      <Results
        title={title}
        correct={session.correct}
        total={questions.length}
        missed={session.missed}
        closeHref={closeHref}
        onAgain={() => setSession(startQuiz(questions))}
      />
    );
  }

  const layout = layoutFor(question, choices);
  const right = answered && isCorrect(question, session.choice!);
  const last = session.index === questions.length - 1;
  const position = `Question ${session.index + 1} of ${questions.length}`;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-ink">
      <header className="flex h-top-bar shrink-0 items-center gap-3 border-b-hairline border-line px-2">
        <IconLink href={closeHref} icon="close" label="Close quiz" />
        <SegmentedProgress
          total={questions.length}
          done={session.index + (answered ? 1 : 0)}
          label={position}
          className="mx-auto w-full max-w-prose flex-1"
        />
        <span
          className="w-12 pr-3 text-right font-mono text-index text-muted tabular-nums"
          aria-hidden
        >
          {session.index + 1}/{questions.length}
        </span>
      </header>
      <main className="mx-auto flex w-full max-w-prose flex-1 flex-col gap-6 px-6 pt-8 pb-safe-bottom">
        <div className="flex flex-col gap-2">
          <p className="text-label text-muted">
            {title}, {QUESTION_KIND_LABELS[question.kind].toLowerCase()}
          </p>
          {/* Keyed by question, so a new one is read out when it arrives. */}
          <h1 key={question.id} className="text-title font-bold text-balance">
            {question.prompt}
          </h1>
        </div>
        {question.context ? (
          <pre className="overflow-x-auto rounded-md bg-surface px-4 py-3 font-mono text-value whitespace-pre-wrap">
            {question.context}
          </pre>
        ) : null}
        <div
          role="group"
          aria-label="Answers"
          className={`grid gap-3 ${layout === 'text' ? 'grid-cols-1' : 'grid-cols-2'}`}
        >
          {choices.map((option, index) => (
            <OptionTile
              key={option.id}
              text={option.text}
              layout={layout}
              state={stateFor(question, session.choice, option.id)}
              disabled={answered}
              keyHint={String(index + 1)}
              onSelect={() => choose(option.id)}
            />
          ))}
        </div>
        {answered ? (
          <FeedbackPanel
            key={question.id}
            result={right ? 'correct' : 'incorrect'}
            title={right ? 'Correct' : 'Not quite'}
            explanation={question.explanation}
            actionLabel={last ? 'See results' : 'Continue'}
            onAction={next}
            focusAction
            secondaryLabel="See in lesson"
            secondaryHref={lessonHref(item)}
          />
        ) : null}
      </main>
    </div>
  );
}

function Results({
  title,
  correct,
  total,
  missed,
  closeHref,
  onAgain,
}: {
  title: string;
  correct: number;
  total: number;
  missed: readonly Question[];
  closeHref: string;
  onAgain: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-prose flex-col gap-8 bg-background px-6 py-12 text-ink">
      <div className="flex flex-col gap-2">
        <p className="text-label text-muted">{title}</p>
        <h1 className="text-title font-bold">{correct === total ? 'All correct' : 'Quiz done'}</h1>
        <p className="font-mono text-value-xl font-bold tabular-nums">
          {correct} / {total}
          <span className="sr-only"> correct</span>
        </p>
      </div>
      {missed.length > 0 ? (
        <section aria-labelledby="missed" className="flex flex-col gap-3">
          <h2 id="missed" className="text-headline font-bold">
            On your revise list
          </h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-body text-ink-2">
            {missed.map((question) => (
              <li key={question.id}>{question.prompt}</li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="text-body text-ink-2">Nothing to revise from this run.</p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button label="Done" href={closeHref} />
        <Button label="Try again" variant="tinted" onClick={onAgain} />
      </div>
    </main>
  );
}
