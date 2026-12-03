import { TOPIC_QUIZZES, TOPICS, isTopicId } from '@/content/registry';

import { NextUpCard, PracticeQuizCard, QuizzesTried, type QuizEntry } from './practice-cards';

/** Every topic with a quiz, in Home order. */
const QUIZZES: QuizEntry[] = TOPICS.flatMap((topic) => {
  const quiz = isTopicId(topic.id) ? TOPIC_QUIZZES[topic.id] : undefined;
  return quiz ? [{ topic, questions: quiz.questions.length }] : [];
});

/**
 * Practice (F-701, F-706, F-1001): one suggestion of what to practise next, then every topic's
 * quiz as a card with its best score. Prerendered; scores and the suggestion fill in after load.
 */
export function PracticeScreen() {
  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-6 py-8 md:py-12">
      <header className="flex max-w-prose flex-col gap-2">
        <h1 className="text-title font-bold">Practice</h1>
        <p className="text-body text-ink-2">
          Quizzes for each topic, and the questions you missed.
        </p>
      </header>
      <NextUpCard quizzes={QUIZZES} />
      <section aria-labelledby="quizzes" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="quizzes" className="text-headline font-bold">
            Topic quizzes
          </h2>
          <QuizzesTried quizzes={QUIZZES} />
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {QUIZZES.map((entry) => (
            <li key={entry.topic.id}>
              <PracticeQuizCard entry={entry} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
