import { Icon } from '@/components/icon';
import { PinnedSection } from '@/components/pinned-section';
import { CATEGORY_TEXT_CLASS } from '@/components/topic-glyph';
import { PRACTICE_SETS } from '@/content/practice-sets';
import { TOPIC_QUIZZES, TOPICS, isTopicId } from '@/content/registry';
import { CATEGORY_LABELS, TOPIC_CATEGORIES } from '@/content/schema';

import { NextUpCard, PracticeQuizCard, QuizzesTried, type QuizEntry } from './practice-cards';
import { PracticeSetCard } from './practice-set-card';

/** Every topic with a quiz, in Home order. */
const QUIZZES: QuizEntry[] = TOPICS.flatMap((topic) => {
  const quiz = isTopicId(topic.id) ? TOPIC_QUIZZES[topic.id] : undefined;
  return quiz ? [{ topic, questions: quiz.questions.length }] : [];
});

/** The quizzes in Home's parts, in curriculum order; a part with no quiz is left out. */
const GROUPS = TOPIC_CATEGORIES.flatMap((category) => {
  const quizzes = QUIZZES.filter((entry) => entry.topic.category === category);
  return quizzes.length > 0 ? [{ category, quizzes }] : [];
});

/**
 * Practice (F-701, F-706, F-1001): one suggestion of what to practise next as the page's feature,
 * the Spot the pattern quiz (PT-10), then every topic's quiz as a compact card with its best
 * score, in Home's parts with the part's name pinned beside them. Prerendered; scores and the
 * suggestion fill in after load.
 */
export function PracticeScreen() {
  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 pt-12 pb-16 sm:px-6 md:gap-14 md:pt-16 md:pb-24">
      <header className="flex max-w-prose flex-col gap-3">
        <h1 className="font-serif text-masthead-sm">Practice</h1>
        <p className="text-body text-pretty text-ink-2 md:text-caption">
          A short quiz for every topic, and a mixed one for spotting interview patterns. Questions
          you miss go on a revise list, so they come back until you get them right.
        </p>
      </header>
      <NextUpCard quizzes={QUIZZES} />
      <PracticeSetCard set={PRACTICE_SETS['spot-the-pattern']} />
      <section aria-labelledby="quizzes" className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="quizzes" className="font-serif text-title md:text-display">
            Topic quizzes
          </h2>
          <QuizzesTried quizzes={QUIZZES} />
        </div>
        <ol aria-label="Quizzes by part" className="flex flex-col">
          {GROUPS.map(({ category, quizzes }) => (
            <li key={category}>
              <PinnedSection
                id={`quizzes-${category}`}
                title={CATEGORY_LABELS[category]}
                level="h3"
                icon={
                  <span className={CATEGORY_TEXT_CLASS[category]}>
                    <Icon name={`cat-${category}`} size="md" weight="duotone" />
                  </span>
                }
                aside={<QuizzesTried quizzes={quizzes} />}
              >
                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {quizzes.map((entry) => (
                    <li key={entry.topic.id}>
                      <PracticeQuizCard entry={entry} />
                    </li>
                  ))}
                </ul>
              </PinnedSection>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
