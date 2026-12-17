import { expect, test } from '@playwright/test';

test('snaps the mobile reel feed and pauses background media after rapid scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const scroller = page.getByRole('region', { name: 'Vertical reel player' });
  const videos = scroller.locator('video');
  await expect(videos).toHaveCount(3);
  await scroller.evaluate((node) => node.scrollIntoView({ block: 'start' }));

  const playing = () => videos.evaluateAll((nodes) => nodes.map((video) => !video.paused));
  await expect.poll(playing).toEqual([true, false, false]);
  await expect(scroller).toHaveCSS('scroll-snap-type', 'y mandatory');
  await expect(scroller).toHaveCSS('height', '800px');
  await expect(videos.first()).toHaveCSS('object-fit', 'cover');

  await scroller.evaluate((node) => {
    node.scrollTo(0, 2 * node.clientHeight);
    node.scrollTo(0, 0);
    node.scrollTo(0, 2 * node.clientHeight);
  });
  await expect.poll(playing).toEqual([false, false, true]);
  await expect.poll(() => videos.last().evaluate((video) => video.currentTime)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);

  const last = scroller.getByRole('article', { name: 'Synchronized inputs' });
  await last.getByRole('button', { name: 'Previous reel' }).click();
  await expect.poll(playing).toEqual([false, true, false]);

  await page.getByRole('button', { name: 'Activity', exact: true }).click();
  await expect(scroller).toHaveCount(0);
});

test('handles an autoplay rejection and allows manual retry', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    let rejectOnce = true;
    HTMLMediaElement.prototype.play = function () {
      if (rejectOnce) {
        rejectOnce = false;
        return Promise.reject(new DOMException('Blocked by test', 'NotAllowedError'));
      }
      return play.call(this);
    };
  });
  await page.goto('/');
  const scroller = page.getByRole('region', { name: 'Vertical reel player' });
  await scroller.evaluate((node) => node.scrollIntoView({ block: 'start' }));
  const first = scroller.getByRole('article', { name: 'Opening input sequence' });

  await expect(first.getByText('Playback could not start. Select Play to try again.')).toBeVisible();
  await first.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(first.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await first.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(first.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});

test('reads real counts and persists endorsement clicks from two browser clients', async ({ browser, request, baseURL }) => {
  const baseline = await request.get('/api/v2/reels').then((response) => response.json());
  const initial = baseline[0].endorsements;
  const sessions = await Promise.all([browser.newPage({ baseURL }), browser.newPage({ baseURL })]);

  try {
    const cards = await Promise.all(sessions.map(async (page) => {
      await page.goto('/');
      const card = page.getByRole('article', { name: 'Opening input sequence' });
      await expect(card.getByLabel('Endorsements')).toHaveText(String(initial));
      return card;
    }));

    await Promise.all(cards.map((card) => card.getByRole('button', { name: 'Endorse', exact: true }).click()));
    await expect.poll(async () => (await Promise.all(cards.map(async (card) =>
      Number(await card.getByLabel('Endorsements').textContent()),
    ))).sort((a, b) => a - b)).toEqual([initial + 1, initial + 2]);

    await sessions[0].reload();
    const refreshed = sessions[0].getByRole('article', { name: 'Opening input sequence' });
    await expect(refreshed.getByLabel('Endorsements')).toHaveText(String(initial + 2));
  } finally {
    await Promise.all(sessions.map((page) => page.close()));
  }
});

test('shows an endorsement failure without changing the displayed count', async ({ page }) => {
  await page.route('**/api/v2/reels/*/endorse', (route) => route.fulfill({ status: 503, json: { error: 'Test failure.' } }));
  await page.goto('/');
  const card = page.getByRole('article', { name: 'Pointer tracking review' });
  const count = card.getByLabel('Endorsements');
  const initial = await count.textContent();

  await card.getByRole('button', { name: 'Endorse', exact: true }).click();
  await expect(card.getByRole('alert')).toContainText('Could not confirm endorsement');
  await expect(count).toHaveText(initial);
  await expect(card.getByRole('button', { name: 'Endorse', exact: true })).toBeEnabled();
});

test('combines player and stage filters and preserves petition idempotency across reload', async ({page}) => {
  await page.goto('/');
  await page.getByLabel('Player', {exact:true}).selectOption('TanVuu');
  await page.getByLabel('Stage', {exact:true}).selectOption('Group stage');
  const card = page.getByRole('article');
  await expect(card).toHaveCount(1);
  await expect(card).toHaveAccessibleName('Pointer tracking review');
  await expect(card.locator('.telemetry-hud')).toContainText('60 fps');
  const saved = page.waitForResponse(response => response.url().endsWith('/endorse') && response.status() === 200);
  await card.getByRole('button', {name:'Endorse',exact:true}).click();
  await saved;
  await page.reload();
  const same = page.getByRole('article',{name:'Pointer tracking review'});
  await same.getByRole('button',{name:'Endorse',exact:true}).click();
  await expect(same.getByRole('alert')).toContainText('already endorsed');
  await page.getByLabel('Stage', {exact:true}).selectOption('Finals');
  await expect(card).toHaveAccessibleName('Synchronized inputs');
});
