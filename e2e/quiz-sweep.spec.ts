import { expect, test, type ConsoleMessage, type Page } from '@playwright/test';

import { answerOf, choicesOf } from '@/content/quiz';
import { getTopicMeta, TOPIC_IDS, TOPIC_QUIZZES } from '@/content/registry';

/**
 * Every topic's quiz, by keyboard (F-701, F-705, F-706): number keys answer, Enter continues.
 * The first question is missed on purpose, so the score persists below full and the question
 * lands on the revise list; Revise then answers it right and it leaves the list.
 */
const isFaviconMiss = (message: ConsoleMessage) => message.location().url.endsWith('/favicon.ico');
/**
 * WebKit raises a page error for a link prefetch that a navigation cuts off. The app makes no
 * cross-origin requests, so this message is only ever that.
 */
const isCutOffPrefetch = (error: Error) => error.message.endsWith('due to access control checks.');

/** The 1-based key of the right (or a wrong) answer to a question. */
function keyFor(topicId: (typeof TOPIC_IDS)[number], index: number, right: boolean) {
  const question = TOPIC_QUIZZES[topicId]!.questions[index]!;
  const answer = answerOf(question);
  return String(choicesOf(question).findIndex((choice) => (choice.id === answer) === right) + 1);
}

/**
 * Answers with a number key; Continue (or See results) then takes focus, so Enter presses it.
 * The question is in the prerendered HTML, so it shows before the page is interactive, and a key
 * pressed before hydration is lost. Press again until the answer lands: once a question is
 * answered, its number keys do nothing, so a second press can't change the answer.
 */
async function answer(page: Page, key: string) {
  const next = page.getByRole('button', { name: /^(Continue|See results)$/ });
  await expect(async () => {
    await page.keyboard.press(key);
    await expect(next).toBeFocused({ timeout: 1000 });
  }).toPass();
}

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
