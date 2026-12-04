import { expect, test } from '@playwright/test';

test('a dispatch-only consumer does not render again when app state changes', async ({ page }) => {
  await page.goto('/tests/fixtures/context-probe.html');
  const button = page.getByRole('button', { name: 'Toggle theme' });
  const state = page.getByRole('status');
  await expect(button).toHaveAttribute('data-renders', '1');
  await expect(state).toHaveText('dark');

  await button.click();
  await expect(state).toHaveText('light');
  await button.click();
  await expect(state).toHaveText('dark');
  await expect(button).toHaveAttribute('data-renders', '1');
});
