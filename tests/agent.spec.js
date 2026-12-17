import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.registry = new Map();
    Object.defineProperty(navigator, 'modelContext', { configurable: true, value: {
      registerTool(tool) { window.registry.set(tool.name, tool); },
      unregisterTool(name) { window.registry.delete(name); },
    } });
  });
});

test('read-only results track library changes and expire on exit', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  expect(await page.evaluate(async () => {
    window.search = window.registry.get('queryEvidenceTelemetry');
    return (await window.search.execute({player:'Himass'})).length;
  })).toBe(2);
  await page.getByRole('button', { name: 'Activity', exact: true }).click();
  expect(await page.evaluate(() => window.registry.size)).toBe(0);
  expect(await page.evaluate(() => window.search.execute({ player: 'Himass' }).then(() => 'active', () => 'expired'))).toBe('expired');
});

async function openRoom(page) {
  await page.goto('/tests/fixtures/chat.html');
  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  await expect(page.getByRole('log')).toBeVisible();
}

test('invalid tool input returns a domain validation error', async ({ page }) => {
  await openRoom(page);
  expect(await page.evaluate(() => window.registry.get('draftCommunityAppeal')
    .execute({ roomId: 'general', message: 10 }).catch(error => error.message))).toBe('Invalid room or message.');
});

test('dismissal leaves the room empty and keyboard approval only fills the composer', async ({ page }) => {
  await openRoom(page);
  const start = () => page.evaluate(() => {
    window.result = window.registry.get('draftCommunityAppeal').execute(
      { roomId: 'general', message: 'Review the opening clip.' },
      { requestUserInteraction: callback => callback() },
    ).catch(error => error.message);
  });
  await start();
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.result)).toBe('Message canceled.');
  await expect(page.getByRole('log').getByRole('listitem')).toHaveCount(0);
  await start();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Message',{exact:true})).toHaveValue('Review the opening clip.');
  await expect(page.getByRole('log').getByRole('listitem')).toHaveCount(0);
  await expect(page.getByRole('log')).toHaveAttribute('aria-live', 'polite');
});

test('agent cannot supply unsupported fields to an approval', async ({ page }) => {
  await openRoom(page);
  await page.evaluate(() => {
    window.result = window.registry.get('draftCommunityAppeal').execute(
      { roomId: 'general', message: 'Hello', senderUid: 'other' },
    ).catch(error => error.message);
  });
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => window.result)).toBe('Invalid room or message.');
});

test('a host without interaction support cannot start an agent write', async ({page}) => {
  await openRoom(page);
  await page.evaluate(() => {
    window.result = window.registry.get('draftCommunityAppeal').execute({roomId:'general', message:'Review'}).catch(e => e.message);
  });
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => window.result)).toBe('Host approval is unavailable.');
});
