import { expect, test, type Page } from '@playwright/test';

const problems: string[] = [];

test.beforeEach(async ({ page }) => {
  problems.length = 0;
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('request', (r) => { if (!/^(http:\/\/localhost:5199\/|data:|ws:\/\/localhost:5199)/.test(r.url())) problems.push(r.url()); });
  await page.goto('/');
});
test.afterEach(() => expect(problems).toEqual([]));

const phone = () => test.info().project.name === 'phone';
const enter = (page: Page) => page.locator('hdc-outside .marker.home').click();
const openRoom = (page: Page, name: string) =>
  page.locator(phone() ? 'hdc-inside .list .open' : 'hdc-inside .label .open').filter({ hasText: name }).click();
const toggle = async (page: Page, name: string) => {
  await page.getByText('Demo controls').click();
  await page.getByLabel(name).check();
  await page.getByText('Demo controls').click();
};
const outside = (page: Page) => expect(page.locator('hdc-outside')).not.toHaveAttribute('inert', '');
const plan = async (page: Page) => {
  await expect(page.locator('hdc-inside')).not.toHaveAttribute('inert', '');
  await expect(page.locator('hdc-room')).toHaveCount(0);
  await expect(page.locator('hdc-outside')).toBeHidden();
};
const room = (page: Page, name: string) => expect(page.locator('hdc-room h2')).toHaveText(name);
const shot = (page: Page, name: string) => page.screenshot({ path: `screenshots/${test.info().project.name}-${name}.png` });

test('dives in and comes back with the browser', async ({ page }) => {
  await outside(page);
  await page.waitForTimeout(800);
  await shot(page, '1-outside');
  await enter(page);
  await plan(page);
  await shot(page, '2-inside');
  await page.locator('.heat-switch').click();
  await shot(page, '3-heat');
  await openRoom(page, 'Living room');
  await room(page, 'Living room');
  await page.waitForTimeout(900);
  await shot(page, '4-room');
  await page.goBack();
  await plan(page);
  await page.goBack();
  await outside(page);
});

test('returns to the same room after a reload', async ({ page }) => {
  await enter(page);
  await openRoom(page, 'Kitchen');
  await room(page, 'Kitchen');
  await page.reload();
  await room(page, 'Kitchen');
  await page.locator('.back').click();
  await plan(page);
  await page.locator('.back').click();
  await outside(page);
});

test('never invents zeros when the source is offline', async ({ page }) => {
  await expect(page.locator('hdc-outside')).toContainText('3.4 kW');
  await toggle(page, 'Source offline');
  await expect(page.locator('hdc-outside')).not.toContainText(/\d\s*k?W/);
  await shot(page, '5-offline');
});

test('a light switched on in a room glows on the plan', async ({ page }) => {
  await enter(page);
  await expect(page.locator('polygon.glow[data-room=hall]')).toHaveCount(0);
  await openRoom(page, 'Hall');
  const light = page.locator('hdc-room').getByRole('switch', { name: 'Hall' });
  await light.click();
  await expect(light).toHaveAttribute('aria-checked', 'true');
  await page.locator('.back').click();
  await expect(page.locator('polygon.glow[data-room=hall]')).toHaveCount(1);
});

test('a failed service puts the switch back and says so', async ({ page }) => {
  await toggle(page, 'Service fails');
  await enter(page);
  await openRoom(page, 'Hall');
  const light = page.locator('hdc-room').getByRole('switch', { name: 'Hall' });
  await light.click();
  await expect(page.locator('hdc-room [role=alert]')).toBeVisible();
  await expect(light).toHaveAttribute('aria-checked', 'false');
});

test('works with the keyboard alone', async ({ page }) => {
  test.skip(phone(), 'no keyboard');
  const focused = () => page.evaluate(() => {
    let e = document.activeElement;
    while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement;
    return e?.getAttribute('aria-label') ?? e?.textContent?.trim() ?? '';
  });
  const tabTo = async (label: RegExp) => {
    for (let i = 0; i < 40; i++) {
      if (label.test(await focused())) return;
      await page.keyboard.press('Tab');
    }
    throw new Error(`Cannot reach ${label}`);
  };
  await tabTo(/Enter|inside/i);
  await page.keyboard.press('Enter');
  await plan(page);
  await tabTo(/^Kitchen/);
  await page.keyboard.press('Enter');
  await room(page, 'Kitchen');
  await tabTo(/^Table$/);
  await page.keyboard.press('Space');
  await expect(page.getByRole('switch', { name: 'Table' })).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await plan(page);
  await page.keyboard.press('Escape');
  await outside(page);
});

for (const viewport of [null, { width: 1920, height: 1080 }, { width: 1024, height: 768 }]) {
  test(`the first dive keeps the house in place (${viewport?.width ?? 'default'})`, async ({ page }) => {
    test.skip(Boolean(viewport) && phone(), 'desktop sizes');
    if (viewport) {
      await page.setViewportSize(viewport);
      await page.reload();
    }
    await page.waitForTimeout(300);
    await enter(page);
    await page.waitForFunction(() => document.querySelector('house-dive-card')!.shadowRoot!.querySelector('hdc-outside')!.getAnimations().length > 0);
    const gap = await page.evaluate(async () => {
      const root = document.querySelector('house-dive-card')! as any;
      const [out, inn] = ['hdc-outside', 'hdc-inside'].map((tag) => root.shadowRoot.querySelector(tag));
      for (const view of [out, inn]) for (const a of view.getAnimations()) { a.pause(); a.currentTime = 799.9; }
      const { anchors } = root.config.transition;
      const at = (view: any, [x, y]: number[]) => {
        const r = view.shadowRoot.querySelector('.stage').getBoundingClientRect();
        return [r.left + (x / 100) * r.width, r.top + (y / 100) * r.height];
      };
      return Math.max(...[0, 1].flatMap((i) => {
        const [a, b] = [at(out, anchors.outside[i]), at(inn, anchors.inside[i])];
        return [Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])];
      }));
    });
    expect(gap).toBeLessThan(3);
  });
}

test('shows the middle of a dive', async ({ page }) => {
  await page.waitForTimeout(300);
  await enter(page);
  await page.waitForFunction(() => document.querySelector('house-dive-card')!.shadowRoot!.querySelector('hdc-outside')!.getAnimations().length > 0);
  await page.evaluate(() => {
    const root = document.querySelector('house-dive-card')!.shadowRoot!;
    for (const tag of ['hdc-outside', 'hdc-inside']) for (const a of root.querySelector(tag)!.getAnimations()) { a.pause(); a.currentTime = 440; }
  });
  await shot(page, '6-diving');
});
