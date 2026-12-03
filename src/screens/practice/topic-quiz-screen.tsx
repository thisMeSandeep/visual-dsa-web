'use client';

import { useState } from 'react';

import { isTopicId, TOPIC_QUIZZES } from '@/content/registry';
import type { TopicMeta } from '@/content/schema';
import { useProgress } from '@/stores/progress';

import { QuizRunner, type QuizItem } from './quiz-runner';

/**
 * A topic's quiz (F-701, F-704, F-705, F-706). Every answer updates the revise list, and the
 * score is saved when the quiz ends.
 */
export function TopicQuizScreen({ topic }: { topic: TopicMeta }) {
  const quiz = isTopicId(topic.id) ? TOPIC_QUIZZES[topic.id] : undefined;
  const [items] = useState<QuizItem[]>(
    () => quiz?.questions.map((question) => ({ topicId: topic.id, question })) ?? [],
  );
  const { recordAnswer, recordQuizScore } = useProgress.getState();
  return (
    <QuizRunner
      title={topic.title}
      items={items}
      closeHref={`/topic/${topic.id}`}
      onAnswer={(item, correct) => recordAnswer(item.topicId, item.question.id, correct)}
      onFinish={(correct, total) => recordQuizScore(topic.id, correct, total)}
    />
  );
}
