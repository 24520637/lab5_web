import { expect, test } from '@playwright/test';

async function signIn(page) {
  await page.goto('/tests/fixtures/chat.html');
  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  await expect(page.getByRole('status')).toHaveText('Live');
}

test('provides the Messaging tab with a clear unconfigured state', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Messaging', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Archive chat' })).toBeVisible();
  await expect(page.getByText('Messaging is unavailable', { exact: false })).toBeVisible();
});

test('keeps one connection across incoming renders and fully cleans up on switch and sign-out', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await signIn(page);
  const metrics = () => page.evaluate(() => window.chatFixture.metrics);
  expect(await metrics()).toMatchObject({ created: 1, active: 1, disconnected: 0 });

  await page.evaluate(() => window.chatFixture.receive('general', 'First live message'));
  await expect(page.getByText('First live message')).toBeVisible();
  await page.evaluate(() => window.chatFixture.receive('general', 'Second live message'));
  await expect(page.getByText('Second live message')).toBeVisible();
  expect(await metrics()).toMatchObject({ created: 1, active: 1, disconnected: 0 });

  await page.getByRole('button',{name:'Choose room'}).click();
  await page.getByRole('button', { name: 'Hen Ho Nhung Khong Yeu' }).click();
  await expect(page.getByRole('heading', { name: 'Hen Ho Nhung Khong Yeu' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Live');
  await expect(page.getByText('First live message')).toHaveCount(0);
  expect(await metrics()).toMatchObject({ created: 2, active: 1, disconnected: 1, unbound: 1, unsubscribed: 1 });

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
  expect(await metrics()).toMatchObject({ active: 0, disconnected: 2, unbound: 2, unsubscribed: 2 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('deduplicates an API response and its broadcast, then reconciles history on reconnect', async ({ page }) => {
  await signIn(page);
  const log = page.getByRole('log', { name: 'Room messages' });
  await page.getByLabel('Message', { exact: true }).fill('One persisted message');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(log.getByText('One persisted message')).toHaveCount(1);
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('');

  await page.evaluate(() => window.chatFixture.disconnect('general'));
  await expect(page.getByRole('status')).toHaveText('Disconnected');
  await page.evaluate(() => window.chatFixture.reconnect('general', 'Missed while offline'));
  await expect(page.getByRole('status')).toHaveText('Live');
  await expect(log.getByText('Missed while offline')).toBeVisible();
  await expect(log.getByText('One persisted message')).toHaveCount(1);
});

test('offers exactly the two homework rooms', async ({page}) => {
  await signIn(page);
  await expect(page.getByRole('navigation',{name:'Chat rooms'}).getByRole('button')).toHaveText(['Community Appeal Hub','Hen Ho Nhung Khong Yeu']);
});
test('drawer responds to container width and reports its state', async ({page}) => {
  await signIn(page);
  await page.locator('.messaging').evaluate(el => {el.style.width='600px'});
  const toggle=page.getByRole('button',{name:'Choose room'});
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await page.getByRole('button',{name:'Hen Ho Nhung Khong Yeu'}).click();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await page.locator('.messaging').evaluate(el => {el.style.width='601px'});
  await expect(toggle).toBeHidden();
  await expect(page.getByRole('navigation',{name:'Chat rooms'})).toBeVisible();
});
