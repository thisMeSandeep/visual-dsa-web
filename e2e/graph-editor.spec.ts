import { expect, test, type Page } from '@playwright/test';

/**
 * The graph editor (F-604) with a mouse and on a touch screen: add, join, select, delete, undo
 * and reset, and a refused edit explained on the canvas.
 */
const GRAPH_TOPICS = [
  'graph-basics',
  'breadth-first-search',
  'depth-first-search',
  'topological-sort',
  'dijkstra',
] as const;

const stat = (page: Page, label: string) =>
  page
    .getByRole('list', { name: 'Stats' })
    .getByText(label, { exact: true })
    .locator('xpath=following-sibling::*[1]');
const node = (page: Page, index: number) =>
  page.locator(`main svg[role="img"] [data-id="node-${index}"]`);
const board = (page: Page) => page.locator('main svg[role="img"] [data-id="graph-board"]');

/** A point on the board, from its top left (0 to 1 each way), in page pixels. */
async function onBoard(page: Page, x: number, y: number) {
  const box = (await board(page).boundingBox())!;
  return { x: box.x + x * box.width, y: box.y + y * box.height };
}
/** A node's centre once the drawing has stopped moving (it re-fits as the graph grows). */
async function centre(page: Page, index: number) {
  let box = (await node(page, index).boundingBox())!;
  await expect(async () => {
    const before = box;
    await page.waitForTimeout(100);
    box = (await node(page, index).boundingBox())!;
    expect(box).toEqual(before);
  }).toPass();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test.describe('with a mouse', () => {
  test('builds a graph, refuses a crowded node, and undoes and resets', async ({ page }) => {
    await page.goto('/topic/graph-basics/play');
    await page.getByRole('radio', { name: 'Empty', exact: true }).click();
    await expect(stat(page, 'Vertices')).toHaveText('0');

    for (const [x, y] of [
      [0.2, 0.3],
      [0.8, 0.7],
    ] as const) {
      const at = await onBoard(page, x, y);
      await page.mouse.click(at.x, at.y);
    }
    await expect(stat(page, 'Vertices')).toHaveText('2');

    // Too close to A: refused, and the caption says why.
    const near = await onBoard(page, 0.3, 0.3);
    await page.mouse.click(near.x, near.y);
    await expect(page.getByRole('main').getByText(/too close to/)).toBeVisible();
    await expect(stat(page, 'Vertices')).toHaveText('2');

    const a = await centre(page, 0);
    await page.mouse.click(a.x, a.y);
    await expect(page.getByRole('textbox', { name: 'From' })).toHaveValue('A');
    const b = await centre(page, 1);
    await page.mouse.click(b.x, b.y);
    await expect(stat(page, 'Edges')).toHaveText('1');

    // Right-click the middle of the edge to select it; Delete removes it.
    await page.mouse.click((a.x + b.x) / 2, (a.y + b.y) / 2, { button: 'right' });
    await expect(page.getByRole('region', { name: /Selected: Edge A–B/ })).toBeVisible();
    await page.keyboard.press('Delete');
    await expect(stat(page, 'Edges')).toHaveText('0');
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(stat(page, 'Edges')).toHaveText('1');
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(stat(page, 'Vertices')).toHaveText('0');
  });

  for (const topicId of GRAPH_TOPICS) {
    test(`${topicId}: a clicked node starts the search, and an added node can be undone`, async ({
      page,
    }) => {
      await page.goto(`/topic/${topicId}/play`);
      const vertices = Number(await stat(page, 'Vertices').textContent());
      const second = await centre(page, 1);
      await page.mouse.click(second.x, second.y);
      await expect(page.getByRole('region', { name: /Selected: Node/ })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('region', { name: /Selected/ })).toHaveCount(0);

      // Somewhere empty: try spots until one isn't crowded.
      for (const [x, y] of [
        [0.02, 0.98],
        [0.98, 0.02],
        [0.98, 0.98],
        [0.02, 0.02],
      ] as const) {
        const at = await onBoard(page, x, y);
        await page.mouse.click(at.x, at.y);
        if ((await stat(page, 'Vertices').textContent()) === String(vertices + 1)) break;
      }
      await expect(stat(page, 'Vertices')).toHaveText(String(vertices + 1));
      await page.keyboard.press('u');
      await expect(stat(page, 'Vertices')).toHaveText(String(vertices));
    });
  }
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('taps add and join nodes; a long-press selects', async ({ page, browserName }) => {
    await page.goto('/topic/graph-basics/play');
    await page.getByRole('radio', { name: 'Empty', exact: true }).tap();
    for (const [x, y] of [
      [0.2, 0.3],
      [0.8, 0.7],
    ] as const) {
      const at = await onBoard(page, x, y);
      await page.touchscreen.tap(at.x, at.y);
    }
    await expect(stat(page, 'Vertices')).toHaveText('2');
    const a = await centre(page, 0);
    const b = await centre(page, 1);
    await page.touchscreen.tap(a.x, a.y);
    await page.touchscreen.tap(b.x, b.y);
    await expect(stat(page, 'Edges')).toHaveText('1');

    // Holding a finger needs raw touch events, which only Chromium's protocol sends.
    test.skip(browserName !== 'chromium', 'long-press needs CDP touch events');
    const cdp = await page.context().newCDPSession(page);
    const point = [{ x: a.x, y: a.y }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point });
    await page.waitForTimeout(700);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.getByRole('region', { name: /Selected: Node A/ })).toBeVisible();
    // The lift after a long-press doesn't also count as a tap (which would deselect A).
    await expect(stat(page, 'Edges')).toHaveText('1');
  });
});
