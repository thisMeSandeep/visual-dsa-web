/** Shared by the quiz specs: answering by keyboard, and the console noise they ignore. */
import { expect, type ConsoleMessage, type Page } from '@playwright/test';

import { answerOf, choicesOf } from '@/content/quiz';
import type { Question } from '@/content/schema';

export const isFaviconMiss = (message: ConsoleMessage) =>
  message.location().url.endsWith('/favicon.ico');
/**
 * WebKit raises a page error for a link prefetch that a navigation cuts off. The app makes no
 * cross-origin requests, so this message is only ever that.
 */
export const isCutOffPrefetch = (error: Error) =>
  error.message.endsWith('due to access control checks.');

/**
 * Answers with a number key; Continue (or See results) then takes focus, so Enter presses it.
 * The question is in the prerendered HTML, so it shows before the page is interactive, and a key
 * pressed before hydration is lost. Press again until the answer lands: once a question is
 * answered, its number keys do nothing, so a second press can't change the answer.
 */
export async function answer(page: Page, key: string) {
  const next = page.getByRole('button', { name: /^(Continue|See results)$/ });
  await expect(async () => {
    await page.keyboard.press(key);
    await expect(next).toBeFocused({ timeout: 1000 });
  }).toPass();
}

/** The 1-based key of the right (or a wrong) answer to a question. */
export function keyFor(question: Question, right: boolean) {
  const answer = answerOf(question);
  return String(choicesOf(question).findIndex((choice) => (choice.id === answer) === right) + 1);
}
