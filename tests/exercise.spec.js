import { expect, test } from '@playwright/test';

test('HTML theme and CSS match state at startup and after each toggle', async ({ page }) => {
  await page.goto('/');
  const root = page.locator('html');
  const toggle = page.getByRole('button', { name: 'Switch theme' });

  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveCSS('color-scheme', 'dark');

  await toggle.click();
  await expect(root).toHaveAttribute('data-theme', 'light');
  await expect(root).toHaveCSS('color-scheme', 'light');
  await expect(page.getByRole('button', { name: 'Reels', pressed: true })).toBeVisible();

  await toggle.click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveCSS('color-scheme', 'dark');
});

test('keyboard tab selection keeps the current theme and fits at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.goto('/');
  const picker = page.getByRole('navigation', { name: 'Choose a section' });
  const reels = picker.getByRole('button', { name: 'Reels' });
  const activity = picker.getByRole('button', { name: 'Activity' });

  await expect(picker).toHaveCSS('display', 'flex', { timeout: 2000 });
  await expect(reels).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Evidence library' })).toBeVisible();

  await page.getByRole('button', { name: 'Switch theme' }).focus();
  await page.keyboard.press('Tab');
  await expect(reels).toBeFocused();
  await expect(reels).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab');
  await expect(activity).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(activity).toHaveAttribute('aria-pressed', 'true');
  await expect(reels).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('heading', { name: 'Activity' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Evidence library' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Switch theme' }).click();
  await expect(activity).toHaveAttribute('aria-pressed', 'true');
  await reels.click();
  await expect(reels).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
