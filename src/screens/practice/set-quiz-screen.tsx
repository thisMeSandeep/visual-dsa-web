'use client';

import { useState } from 'react';

import type { PracticeSet } from '@/content/schema';
import { useProgress } from '@/stores/progress';

import { QuizRunner, type QuizItem } from './quiz-runner';

/**
 * A practice set's quiz (PT-10), such as Spot the pattern: the topic quiz's screen, with the
 * missed questions on the revise list under the set's id and the score saved under it at the
 * end. "See in lesson" opens each question's own topic. Close goes back to Practice.
 */
export function SetQuizScreen({ set }: { set: PracticeSet }) {
  const [items] = useState<QuizItem[]>(() =>
    set.questions.map((question) => ({ quizId: set.id, question })),
  );
  const { recordAnswer, recordSetScore } = useProgress.getState();
  return (
    <QuizRunner
      title={set.title}
      items={items}
      closeHref="/practice"
      onAnswer={(item, correct) => recordAnswer(item.quizId, item.question.id, correct)}
      onFinish={(correct, total) => recordSetScore(set.id, correct, total)}
    />
  );
}
