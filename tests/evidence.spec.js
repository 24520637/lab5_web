import { expect, test } from '@playwright/test';

test('starts empty and can load and clear evidence clips', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Evidence archive', exact: true }).click();
  const evidence = page.getByRole('region', { name: 'Evidence library' });

  await expect(evidence.getByText('No evidence clips to display.')).toBeVisible();
  await expect(evidence.getByRole('status')).toHaveText('Page 1 of 1');
  await expect(evidence.getByRole('button', { name: 'Previous' })).toBeDisabled();
  await expect(evidence.getByRole('button', { name: 'Next' })).toBeDisabled();
  await expect(evidence.getByRole('button', { name: 'Flagged only' })).toBeDisabled();

  await evidence.getByRole('button', { name: 'Load sample clips' }).click();
  await expect(evidence.getByRole('listitem')).toHaveCount(6);
  await expect(evidence.getByRole('status')).toHaveText('Page 1 of 3');

  await evidence.getByRole('button', { name: 'Clear clips' }).click();
  await expect(evidence.getByText('No evidence clips to display.')).toBeVisible();
  await expect(evidence.getByRole('status')).toHaveText('Page 1 of 1');
});

test('shows the right slice as the page changes and resets after filtering', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Evidence archive', exact: true }).click();
  const evidence = page.getByRole('region', { name: 'Evidence library' });
  const next = evidence.getByRole('button', { name: 'Next' });
  const previous = evidence.getByRole('button', { name: 'Previous' });
  const status = evidence.getByRole('status');
  const cards = evidence.getByRole('listitem');

  await evidence.getByRole('button', { name: 'Load sample clips' }).click();
  await expect(previous).toBeDisabled();
  await expect(cards.first()).toContainText('Opening rotation');

  await next.click();
  await expect(status).toHaveText('Page 2 of 3');
  await expect(cards).toHaveCount(6);
  await expect(cards.first()).toContainText('Compound approach');

  await next.click();
  await expect(status).toHaveText('Page 3 of 3');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Match closing sequence');
  await expect(next).toBeDisabled();

  await previous.click();
  await expect(status).toHaveText('Page 2 of 3');
  await expect(cards.first()).toContainText('Compound approach');
  await next.click();

  const flagged = evidence.getByRole('button', { name: 'Flagged only' });
  await flagged.click();
  await expect(flagged).toHaveAttribute('aria-pressed', 'true');
  await expect(status).toHaveText('Page 1 of 1');
  await expect(cards).toHaveCount(4);
  await expect(cards.first()).toContainText('Roadside encounter');
  await expect(previous).toBeDisabled();
  await expect(next).toBeDisabled();

  await flagged.click();
  await expect(status).toHaveText('Page 1 of 3');
  await expect(cards.first()).toContainText('Opening rotation');
});

test('preserves a retained card node when filtering changes its position', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Evidence archive', exact: true }).click();
  const evidence = page.getByRole('region', { name: 'Evidence library' });
  await evidence.getByRole('button', { name: 'Load sample clips' }).click();

  const delivery = evidence.getByRole('listitem').filter({ hasText: 'Roadside encounter' });
  const original = await delivery.elementHandle();
  await evidence.getByRole('button', { name: 'Flagged only' }).click();
  await expect(evidence.getByRole('listitem').first()).toContainText('Roadside encounter');
  expect(await delivery.evaluate((node, previousNode) => node === previousNode, original)).toBe(true);
});

test('reflows by container width and keeps 44px controls at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 1120, height: 800 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Evidence archive', exact: true }).click();
  const evidence = page.getByRole('region', { name: 'Evidence library' });
  await evidence.getByRole('button', { name: 'Load sample clips' }).click();
  const grid = evidence.getByRole('list', { name: 'Evidence clips' });

  await expect(grid).toHaveCSS('grid-template-columns', /^\S+ \S+ \S+$/);
  await evidence.evaluate((node) => { node.style.inlineSize = '40rem'; });
  await expect(grid).toHaveCSS('grid-template-columns', /^\S+ \S+$/);
  await evidence.evaluate((node) => { node.style.inlineSize = ''; });

  await page.setViewportSize({ width: 375, height: 720 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await expect(grid).toHaveCSS('grid-template-columns', /^\S+$/);
  for (const button of await evidence.getByRole('button').all()) {
    const { width, height } = await button.boundingBox();
    expect(width).toBeGreaterThanOrEqual(44);
    expect(height).toBeGreaterThanOrEqual(44);
  }

  await evidence.getByRole('button', { name: 'Clear clips' }).focus();
  await page.keyboard.press('Tab');
  const flagged = evidence.getByRole('button', { name: 'Flagged only' });
  await expect(flagged).toBeFocused();
  await expect(flagged).toHaveCSS('outline-style', 'solid');
});
