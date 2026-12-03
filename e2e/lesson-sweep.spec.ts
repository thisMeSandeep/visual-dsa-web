import { expect, test, type ConsoleMessage } from '@playwright/test';

import { TOPIC_IDS } from '@/content/registry';

/**
 * Every lesson, every step (Plan.md §7): opens each topic's lesson and steps to the end, failing
 * on a step the canvas can't draw, a scene with no renderer or picture, or any console error.
 */
const DRAW_FAILED = 'This step couldn’t be drawn';
const NO_PICTURE = 'No picture for';
/** The longest lesson has about 110 steps; three browsers run in parallel. */
const LESSON_TIMEOUT_MS = 180_000;

/** Site icons arrive in Step 8.1; until then the browser's own favicon request 404s. */
const isFaviconMiss = (message: ConsoleMessage) => message.location().url.endsWith('/favicon.ico');

for (const topicId of TOPIC_IDS) {
  test(`${topicId}: every lesson step draws`, async ({ page }) => {
    test.setTimeout(LESSON_TIMEOUT_MS);
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
    page.on('console', (message) => {
      if (message.type() === 'error' && !isFaviconMiss(message)) {
        problems.push(`console error: ${message.text()}`);
      }
    });

    await page.goto(`/topic/${topicId}/learn?step=1`);
    const position = page.getByRole('slider', { name: 'Lesson position' });
    await expect(position).toHaveAttribute('aria-valuenow', '1');
    const total = Number(await position.getAttribute('aria-valuemax'));
    expect(total).toBeGreaterThan(1);

    const main = page.getByRole('main');
    // The canvas's drawing group exists only once it has drawn.
    const drawing = main.locator('svg[role="img"] > g');
    for (let step = 1; step <= total; step++) {
      await expect(position, `${topicId} step ${step}`).toHaveAttribute(
        'aria-valuenow',
        String(step),
      );
      await expect(drawing, `${topicId} step ${step} draws`).toBeAttached();
      await expect(main.getByText(DRAW_FAILED)).toHaveCount(0);
      await expect(main.getByText(NO_PICTURE)).toHaveCount(0);
      if (step < total) await page.keyboard.press('ArrowRight');
    }
    expect(problems, `${topicId}: errors while stepping`).toEqual([]);
  });
}
