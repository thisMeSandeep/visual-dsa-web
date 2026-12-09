'use client';

import Link from 'next/link';
import { useState } from 'react';

import { BackLink } from '@/components/back-link';
import { Button } from '@/components/button';
import { FeedbackPanel } from '@/components/feedback-panel';
import { Icon } from '@/components/icon';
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

/**
 * A question and the quiz it was asked in: a topic's id, or a practice set's. A revise session
 * mixes quizzes.
 */
export type QuizItem = { quizId: string; question: Question };

export type QuizRunnerProps = {
  /** Names the run above each question: the topic, the practice set, or "Revise". */
  title: string;
  items: readonly QuizItem[];
  /** Where Close and Done go. */
  closeHref: string;
  /** Each answer as it's given, e.g. to update the revise list. */
  onAnswer: (item: QuizItem, correct: boolean) => void;
  /** The run is over. */
  onFinish?: (correct: number, total: number) => void;
};

/**
 * The lesson at a question's chapter (F-705): in the topic the question names, else its quiz's
 * topic. Every practice set question names one (validatePracticeSets).
 */
export const lessonHref = ({ quizId, question }: QuizItem) =>
  `/topic/${question.topicId ?? quizId}/learn${question.chapterId ? `?chapter=${question.chapterId}` : ''}`;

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
        items={items}
        correct={session.correct}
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
        <BackLink fallback={closeHref} />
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
          <h1 key={question.id} className="text-title text-balance">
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

/**
 * The end of a run: the score as the serif headline, a strip with one mark per question (green
 * right, red missed, in order), then the missed questions as rows that open the lesson at their
 * chapter. The main action is Try again after a miss, Done after a perfect run. Back stays in the
 * top bar, as during the quiz.
 */
function Results({
  title,
  items,
  correct,
  missed,
  closeHref,
  onAgain,
}: {
  title: string;
  items: readonly QuizItem[];
  correct: number;
  missed: readonly Question[];
  closeHref: string;
  onAgain: () => void;
}) {
  const total = items.length;
  const perfect = missed.length === 0;
  const missedIds = new Set(missed.map((question) => question.id));
  const missedItems = items.filter((item) => missedIds.has(item.question.id));
  return (
    <div className="flex min-h-dvh flex-col bg-background text-ink">
      <header className="flex h-top-bar shrink-0 items-center border-b-hairline border-line px-2">
        <BackLink fallback={closeHref} />
      </header>
      <main className="mx-auto flex w-full max-w-prose flex-1 flex-col gap-10 px-6 pt-12 pb-safe-bottom md:pt-16">
        <div className="flex flex-col gap-4">
          <p className="text-body-sm font-medium text-mode-practice-ink">{title}</p>
          <h1 className="font-serif text-masthead-sm text-balance">
            {perfect ? `All ${total} right` : `${correct} of ${total} right`}
          </h1>
          <ol aria-hidden className="flex gap-1">
            {items.map((item) => (
              <li
                key={item.question.id}
                className={`h-1.5 flex-1 rounded-full ${missedIds.has(item.question.id) ? 'bg-danger' : 'bg-success'}`}
              />
            ))}
          </ol>
          <p className="font-mono text-index text-muted tabular-nums">
            {correct} / {total}
            <span className="sr-only"> correct</span>
          </p>
        </div>
        {perfect ? (
          <p className="text-body text-pretty text-ink-2">
            Nothing to revise from this run. Try another topic, or come back to this one later to
            keep it fresh.
          </p>
        ) : (
          <section aria-labelledby="missed" className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h2 id="missed" className="font-serif text-title">
                On your revise list
              </h2>
              <p className="text-body-sm text-pretty text-ink-2">
                They come back on Practice until you get them right. Open one to see it in the
                lesson.
              </p>
            </div>
            <ul className="flex flex-col border-t-hairline border-line">
              {missedItems.map((item) => (
                <li key={item.question.id} className="border-b-hairline border-line">
                  <Link
                    href={lessonHref(item)}
                    className="tint group flex min-h-touch items-start gap-4 rounded-sm px-2 py-3.5"
                  >
                    <span className="flex-1 text-body text-pretty text-ink">
                      {item.question.prompt}
                    </span>
                    <span className="mt-0.5 shrink-0 text-muted group-hover:text-ink">
                      <Icon name="go" size="sm" label="See in lesson" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="flex flex-wrap gap-3">
          {perfect ? (
            <>
              <Button label="Done" size="lg" href={closeHref} />
              <Button label="Try again" variant="secondary" size="lg" onClick={onAgain} />
            </>
          ) : (
            <>
              <Button label="Try again" size="lg" onClick={onAgain} />
              <Button label="Done" variant="secondary" size="lg" href={closeHref} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
