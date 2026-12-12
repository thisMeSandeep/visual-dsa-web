import { expect, test } from '@playwright/test';

/** The top bar on a phone: its sections open from a menu button. */
test.use({ viewport: { width: 375, height: 667 } });

test('the phone menu opens, goes to a section and closes', async ({ page }) => {
  await page.goto('/patterns');
  const bar = page.getByRole('banner');
  await expect(bar.getByRole('link', { name: 'Practice' })).toBeHidden();

  const open = bar.getByRole('button', { name: 'Menu' });
  const menu = page.getByRole('dialog', { name: 'Menu' });
  // The first press can land before the page is interactive, so press until the menu opens.
  await expect(async () => {
    await open.click({ timeout: 1000 });
    await expect(menu).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(menu.getByRole('link')).toHaveText([
    'Learn',
    'Patterns',
    'Cheat sheet',
    'Practice',
    'Settings',
  ]);
  await expect(menu.getByRole('link', { name: 'Patterns' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();

  await open.click();
  await menu.getByRole('link', { name: 'Cheat sheet' }).click();
  await expect(page).toHaveURL(/\/patterns\/cheat-sheet$/);
  await expect(menu).toBeHidden();

  // Going back while it's open closes it too.
  await open.click();
  await expect(menu).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/patterns$/);
  await expect(menu).toBeHidden();
});
