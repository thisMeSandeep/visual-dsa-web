'use client';

import { useState } from 'react';

import { BackLink } from '@/components/back-link';
import { Button } from '@/components/button';
import { isTopicId, TOPIC_QUIZZES } from '@/content/registry';
import { useMounted } from '@/hooks/use-mounted';
import { useProgress } from '@/stores/progress';

import { QuizRunner, type QuizItem } from './quiz-runner';

/** The revise-list questions that still exist in content, oldest first. */
function reviseItems(): QuizItem[] {
  return useProgress.getState().revise.flatMap(({ topicId, questionId }) => {
    const question = isTopicId(topicId)
      ? TOPIC_QUIZZES[topicId]?.questions.find((q) => q.id === questionId)
      : undefined;
    return question ? [{ topicId, question }] : [];
  });
}

/**
 * Revise (F-706): the questions answered wrongly, across topics. A right answer takes one off
 * the list. The set is fixed when the screen opens, so it doesn't shrink mid-run. The list lives
 * in this browser, so the screen renders after mount.
 */
export function ReviseScreen() {
  const mounted = useMounted();
  return mounted ? <Revise /> : null;
}

function Revise() {
  const [items] = useState(reviseItems);
  if (items.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col bg-background text-ink">
        <header className="flex h-top-bar shrink-0 items-center border-b-hairline border-line px-2">
          <BackLink fallback="/practice" />
        </header>
        <main className="mx-auto flex w-full max-w-prose flex-1 flex-col items-start gap-8 px-6 pt-12 md:pt-16">
          <div className="flex flex-col gap-4">
            <h1 className="font-serif text-masthead-sm text-balance">Nothing to revise</h1>
            <p className="text-body text-pretty text-ink-2 md:text-caption">
              Questions you miss in a quiz land here, ready to try again.
            </p>
          </div>
          <Button label="Back to Practice" size="lg" href="/practice" />
        </main>
      </div>
    );
  }
  const { recordAnswer } = useProgress.getState();
  return (
    <QuizRunner
      title="Revise"
      items={items}
      closeHref="/practice"
      onAnswer={(item, correct) => recordAnswer(item.topicId, item.question.id, correct)}
    />
  );
}
