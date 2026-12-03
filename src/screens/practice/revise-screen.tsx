'use client';

import { useState } from 'react';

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
      <main className="mx-auto flex min-h-dvh max-w-prose flex-col justify-center gap-6 px-6 text-ink">
        <div className="flex flex-col gap-2">
          <h1 className="text-title font-bold">Nothing to revise</h1>
          <p className="text-body text-ink-2">
            Questions you miss in a quiz land here, ready to try again.
          </p>
        </div>
        <div>
          <Button label="Back to Practice" href="/practice" />
        </div>
      </main>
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
