import { expect, test } from '@playwright/test';

import { PRACTICE_SETS } from '@/content/practice-sets';
import { cheatSheet } from '@/content/patterns/cheat-sheet';
import { getTopicMeta } from '@/content/registry';

import { answer, isCutOffPrefetch, isFaviconMiss, keyFor } from './quiz-helpers';

/**
 * Spot the pattern (PT-10) and the cheat sheet (PT-11). The set runs by keyboard, missing its
 * first question on purpose: the score shows on Practice and /patterns, the miss lands on the
 * revise list under the set, and "See in lesson" opens the chapter of the topic the question
 * names, not a topic of the set's own.
 */
const set = PRACTICE_SETS['spot-the-pattern'];

test('Spot the pattern runs, saves its score and feeds Revise', async ({ page }) => {
  const total = set.questions.length;
  const problems: string[] = [];
  page.on('pageerror', (error) => {
    if (!isCutOffPrefetch(error)) problems.push(`page error: ${error.message}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error' && !isFaviconMiss(message)) problems.push(message.text());
  });

  await page.goto('/practice');
  await page.getByRole('link', { name: 'Start spotting' }).click();
  await expect(page).toHaveURL(/\/practice\/spot-the-pattern$/);
  for (const [index, question] of set.questions.entries()) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(question.prompt);
    await answer(page, keyFor(question, index !== 0));
    await page.keyboard.press('Enter');
  }
  await expect(page.getByText(`${total - 1} / ${total}`)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  // The best score shows on both cards after a reload.
  for (const path of ['/practice', '/patterns']) {
    await page.goto(path);
    const card = page.getByRole('region', { name: set.title });
    await expect(card.getByText(`${total - 1}/${total}`)).toBeVisible();
    await expect(card.getByRole('link', { name: 'Try it again' })).toBeVisible();
  }

  // Practice names the set as the source of the question to revise.
  await page.goto('/practice');
  await expect(page.getByText(`From ${set.title}.`)).toBeVisible();

  // The miss is on the revise list; "See in lesson" opens the named topic's chapter.
  const [first] = set.questions;
  await page.goto('/revise');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(first!.prompt);
  await answer(page, keyFor(first!, true));
  const topic = getTopicMeta(first!.topicId!)!;
  const chapter = topic.chapters.find((item) => item.id === first!.chapterId)!;
  await page.getByRole('link', { name: 'See in lesson' }).click();
  await expect(page).toHaveURL(new RegExp(`/topic/${topic.id}/learn\\?chapter=${chapter.id}$`));
  await expect(page.getByRole('banner').getByText(chapter.title, { exact: true })).toBeVisible();

  await page.goto('/revise');
  await expect(page.getByRole('heading', { name: 'Nothing to revise' })).toBeVisible();
  expect(problems).toEqual([]);
});

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false });

  test('/patterns is prerendered, with the quiz card and a link to the cheat sheet', async ({
    page,
  }) => {
    await page.goto('/patterns');
    await expect(page.getByRole('heading', { name: 'Interview patterns', level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Start spotting' })).toHaveAttribute(
      'href',
      '/practice/spot-the-pattern',
    );
    await expect(page.getByRole('link', { name: 'Open the cheat sheet' })).toHaveAttribute(
      'href',
      '/patterns/cheat-sheet',
    );
  });

  test('the cheat sheet page is prerendered with every row', async ({ page }) => {
    await page.goto('/patterns/cheat-sheet');
    await expect(page.getByRole('heading', { name: 'Cheat sheet', level: 1 })).toBeVisible();

    const sheet = page.getByRole('table', { name: /Clues in a problem/ });
    for (const group of cheatSheet) {
      await expect(sheet.getByRole('rowheader', { name: group.title })).toBeVisible();
    }
    const rows = cheatSheet.reduce((count, group) => count + group.rows.length, 0);
    // A header row, then a title row and the rows of each group.
    await expect(sheet.getByRole('row')).toHaveCount(1 + cheatSheet.length + rows);
    const [row] = cheatSheet[0]!.rows;
    await expect(
      sheet.getByRole('link', { name: getTopicMeta(row!.topicId)!.title }).first(),
    ).toHaveAttribute('href', `/topic/${row!.topicId}`);
  });
});
