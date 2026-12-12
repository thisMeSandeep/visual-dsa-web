import { expect, test } from '@playwright/test';

/**
 * Offline and installable (F-1108). The rest of the suite blocks service workers
 * (playwright.config.ts); these tests let the worker install, then cut the network.
 */
test.use({ serviceWorkers: 'allow' });

test.describe('offline', () => {
  // Playwright drives service workers fully only in Chromium.
  test.skip(({ browserName }) => browserName !== 'chromium', 'Service workers: Chromium only');

  test('every page works offline after the first visit', async ({ page, context }) => {
    await page.goto('/');
    // Ready once the worker has installed, which is once the whole site is precached.
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((resolve) =>
          navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }),
        );
      }
    });

    await context.setOffline(true);

    // A page never visited, with a query the static file doesn't have.
    await page.goto('/topic/dynamic-programming/learn?chapter=knapsack');
    await expect(page.getByText('0/1 knapsack').first()).toBeVisible();
    await expect(page.getByRole('main').locator('svg[role="img"] > g')).toBeAttached();

    // The Spot the pattern quiz and the patterns cheat sheet.
    await page.goto('/practice/spot-the-pattern');
    await expect(page.getByText(/^Spot the pattern, /)).toBeVisible();
    await page.goto('/patterns/cheat-sheet');
    await expect(page.getByRole('heading', { name: 'Cheat sheet', level: 1 })).toBeVisible();

    // Client-side navigation, which fetches the page's RSC payload.
    await page.goto('/');
    await page.getByRole('link', { name: 'Heap Sort' }).first().click();
    await expect(page).toHaveURL(/\/topic\/heap-sort$/);
    await expect(page.getByRole('heading', { name: 'Heap Sort', level: 1 })).toBeVisible();

    // A URL that isn't part of the site gets the 404 page, not the browser's offline error.
    const missing = await page.goto('/no-such-page');
    expect(missing?.ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test('links a web app manifest the site can be installed from', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();
  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({ start_url: '/', display: 'standalone' });
  for (const icon of manifest.icons as { src: string }[]) {
    expect((await request.get(icon.src)).ok(), icon.src).toBe(true);
  }
});
