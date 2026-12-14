import { expect, test, type Page } from '@playwright/test';

/**
 * The grid editor (docs/patterns.md PT-14) with a mouse, from the keyboard and on a touch screen:
 * walls, the start and the goal, a refused change explained, undo and reset.
 */
const PLAY = '/topic/grid-traversal/play';

const canvas = (page: Page) => page.locator('main svg[role="img"]');
const stat = (page: Page, label: string) =>
  page
    .getByRole('list', { name: 'Stats' })
    .getByText(label, { exact: true })
    .locator('xpath=following-sibling::*[1]');
const tool = (page: Page, name: string) => page.getByRole('radio', { name, exact: true });
const caption = (page: Page, text: RegExp) => page.getByRole('main').getByText(text).first();

/** The middle of a cell, in page pixels, once the canvas has been drawn. */
async function centre(page: Page, row: number, col: number) {
  const cell = canvas(page).locator(`[data-id="cell-${row}-${col}"]`);
  await cell.scrollIntoViewIfNeeded();
  const box = (await cell.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
async function click(page: Page, row: number, col: number) {
  const at = await centre(page, row, col);
  await page.mouse.click(at.x, at.y);
}

test('a click draws walls, and moves the start and the goal', async ({ page }) => {
  await page.goto(PLAY);
  await tool(page, 'Maze').click();
  await expect(stat(page, 'Open cells')).toHaveText('14');
  await page.getByRole('button', { name: 'Shortest path' }).click();
  await page.keyboard.press('End');
  await expect(stat(page, 'Steps')).toHaveText('5');

  // Block the short way: the old answer goes, and the new one is the long way round.
  await click(page, 1, 0);
  await expect(stat(page, 'Open cells')).toHaveText('13');
  await expect(stat(page, 'Steps')).toHaveText('–');
  await page.getByRole('button', { name: 'Shortest path' }).click();
  await page.keyboard.press('End');
  await expect(stat(page, 'Steps')).toHaveText('9');

  // The start has to stay open.
  await click(page, 0, 0);
  await expect(caption(page, /has to stay open/)).toBeVisible();
  await expect(stat(page, 'Open cells')).toHaveText('13');

  await tool(page, 'Goal').click();
  await click(page, 0, 2);
  await page.getByRole('button', { name: 'Shortest path' }).click();
  await page.keyboard.press('End');
  await expect(stat(page, 'Steps')).toHaveText('2');

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(stat(page, 'Open cells')).toHaveText('14');
});

test('the arrow keys and Space draw, without stepping the trace', async ({ page }) => {
  await page.goto(PLAY);
  await tool(page, 'Islands').click();
  await expect(stat(page, 'Land cells')).toHaveText('11');
  await canvas(page).focus();
  // The first key may only show the cursor, if the browser hadn't shown a focus ring yet.
  await page.keyboard.press('ArrowLeft');
  const cursor = canvas(page).locator('[data-id="grid-cursor"]');
  await expect(cursor).toBeAttached();
  const live = page.locator('[aria-live="polite"]').filter({ hasText: /^\(0, \d\), / });
  await expect(live).toHaveText('(0, 0), land.');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(live).toHaveText('(0, 2), water.');
  await page.keyboard.press('Space');
  await expect(stat(page, 'Land cells')).toHaveText('12');
  await page.keyboard.press('u');
  await expect(stat(page, 'Land cells')).toHaveText('11');
});

test('adds as many starts as you like, and takes them away', async ({ page }) => {
  await page.goto(PLAY);
  await tool(page, 'Spread').click();
  await tool(page, 'No starts').click();
  await tool(page, 'Start').click();
  await click(page, 0, 0);
  await click(page, 2, 4);
  await page.getByRole('button', { name: 'Spread', exact: true }).click();
  await page.keyboard.press('End');
  await expect(stat(page, 'Minutes')).toHaveText('3');
  await click(page, 2, 4);
  await page.getByRole('button', { name: 'Spread', exact: true }).click();
  await page.keyboard.press('End');
  await expect(stat(page, 'Minutes')).toHaveText('6');
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });

  test('a tap toggles the cell under the finger, and only that one', async ({ page }) => {
    await page.goto(PLAY);
    await expect(stat(page, 'Open cells')).toHaveText('17');
    for (const [row, col, open] of [
      [0, 0, '16'],
      [3, 5, '15'],
      [0, 3, '16'],
      [0, 0, '17'],
    ] as const) {
      const at = await centre(page, row, col);
      await page.touchscreen.tap(at.x, at.y);
      await expect(stat(page, 'Open cells')).toHaveText(open);
    }
  });
});
