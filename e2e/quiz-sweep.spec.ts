import { expect, test } from '@playwright/test';

import { getTopicMeta, TOPIC_IDS, TOPIC_QUIZZES } from '@/content/registry';

import { answer, isCutOffPrefetch, isFaviconMiss, keyFor as keyForQuestion } from './quiz-helpers';

/**
 * Every topic's quiz, by keyboard (F-701, F-705, F-706): number keys answer, Enter continues.
 * The first question is missed on purpose, so the score persists below full and the question
 * lands on the revise list; Revise then answers it right and it leaves the list.
 */

/** The 1-based key of the right (or a wrong) answer to a topic quiz's question. */
const keyFor = (topicId: (typeof TOPIC_IDS)[number], index: number, right: boolean) =>
  keyForQuestion(TOPIC_QUIZZES[topicId]!.questions[index]!, right);

for (const topicId of TOPIC_IDS) {
  test(`${topicId}: the quiz runs, saves its score and feeds Revise`, async ({ page }) => {
    const quiz = TOPIC_QUIZZES[topicId]!;
    const total = quiz.questions.length;
    const problems: string[] = [];
    page.on('pageerror', (error) => {
      if (!isCutOffPrefetch(error)) problems.push(`page error: ${error.message}`);
    });
    page.on('console', (message) => {
      if (message.type() === 'error' && !isFaviconMiss(message)) problems.push(message.text());
    });

    await page.goto(`/topic/${topicId}/practice`);
    for (let index = 0; index < total; index++) {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        quiz.questions[index]!.prompt,
      );
      await answer(page, keyFor(topicId, index, index !== 0));
      await page.keyboard.press('Enter');
    }
    await expect(page.getByText(`${total - 1} / ${total}`)).toBeVisible();
    // The score is the first text in mono bold; let its font finish loading before navigating, or
    // Firefox logs the cut-off download as an error.
    await page.evaluate(() => document.fonts.ready);

    // The best score shows on Practice after a reload.
    await page.goto('/practice');
    const card = page.getByRole('link', {
      name: new RegExp(`quiz, .*best score ${total - 1} of ${total}`),
    });
    await expect(card).toBeVisible();

    // The missed question is on the revise list; "See in lesson" opens its chapter.
    await page.goto('/revise');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(quiz.questions[0]!.prompt);
    await answer(page, keyFor(topicId, 0, true));
    const chapterId = quiz.questions[0]!.chapterId!;
    const chapter = getTopicMeta(topicId)!.chapters.find((item) => item.id === chapterId)!;
    await page.getByRole('link', { name: 'See in lesson' }).click();
    await expect(page.getByRole('banner').getByText(chapter.title, { exact: true })).toBeVisible();

    // Answered right, it left the list.
    await page.goto('/revise');
    await expect(page.getByRole('heading', { name: 'Nothing to revise' })).toBeVisible();
    expect(problems).toEqual([]);
  });
}
