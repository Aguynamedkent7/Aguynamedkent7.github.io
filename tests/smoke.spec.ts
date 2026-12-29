import { expect, test, type Page } from '@playwright/test';
import { experience, projects, site } from '../app/content';

test('page has every section, project and role as real text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Butaya');
  for (const id of ['projects', 'more', 'experience', 'contact']) await expect(page.locator(`#${id}`)).toBeAttached();
  for (const p of projects) await expect(page.locator('main')).toContainText(p.body.slice(0, 40));
  for (const j of experience) await expect(page.locator('#experience')).toContainText(j.role);
});

test('without hardware 3D the still helmet and screenshots show', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html.no3d')).toBeAttached();
  await expect(page.locator('.poster')).toBeVisible();
  await expect(page.locator('.room .shot').first()).toBeVisible();
});

test('3D scene starts and scrolling opens the roles', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?force3d');
  await expect(page.locator('html.live')).toBeAttached({ timeout: 60_000 });
  await page.locator('.job button').nth(2).evaluate((b: HTMLElement) => b.click());
  await expect(page.locator('.job button').nth(2)).toHaveAttribute('aria-expanded', 'true', { timeout: 20_000 });
  expect(errors).toEqual([]);
});

test('nothing scrolls sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('shows every role open', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.exp.flat')).toBeAttached();
    await expect(page.getByText('commits in the first four weeks')).toBeVisible();
  });
});

test.describe('snapping', () => {
  const y = (page: Page) => page.evaluate(() => Math.round(scrollY));
  const rest = async (page: Page) => { await page.waitForTimeout(1500); return y(page); };

  test('one wheel notch glides to the next project, not instantly', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html.snap')).toBeAttached();
    const vh = await page.evaluate(() => innerHeight);
    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(350);
    const mid = await y(page);
    expect(mid).toBeGreaterThan(5);
    expect(mid).toBeLessThan(vh - 5);
    expect(await rest(page)).toBe(vh);
    await page.mouse.wheel(0, -120);
    expect(await rest(page)).toBe(0);
  });

  test('a trackpad flick with a long tail moves one stop only', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html.snap')).toBeAttached();
    const vh = await page.evaluate(() => innerHeight);
    await page.evaluate(async () => {
      for (let d = 80; d > 1; d *= 0.965) {
        dispatchEvent(new WheelEvent('wheel', { deltaY: d, cancelable: true, bubbles: true }));
        await new Promise((r) => setTimeout(r, 16));
      }
    });
    expect(await rest(page)).toBe(vh);
  });

  test('keys and nav links land on stops', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html.snap')).toBeAttached();
    await page.keyboard.press('ArrowDown');
    expect(await rest(page)).toBe(await page.evaluate(() => innerHeight));
    await page.locator('nav a[href="#experience"]').click();
    await page.waitForTimeout(2200);
    expect(await page.evaluate(() => Math.abs(document.querySelector('.exp')!.getBoundingClientRect().top))).toBeLessThan(2);
  });

  test('a small laptop at 125% zoom still snaps, with every role in view', async ({ page }) => {
    await page.setViewportSize({ width: 1093, height: 506 });
    await page.goto('/');
    await expect(page.locator('html.snap')).toBeAttached();
    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, 120);
    expect(await rest(page)).toBe(506);
    for (let i = 0; i < experience.length; i++) {
      await page.locator('.job button').nth(i).evaluate((b: HTMLElement) => b.click());
      await page.waitForTimeout(1700);
      expect(await page.locator('.job').last().evaluate((e) => e.getBoundingClientRect().bottom)).toBeLessThanOrEqual(506);
    }
  });

  test('a window too short to snap glides instead of jumping', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 380 });
    await page.goto('/');
    await expect(page.locator('html.fx')).toBeAttached();
    await expect(page.locator('html.snap')).not.toBeAttached();
    await page.evaluate(() => {
      const seen: number[] = [];
      Object.assign(window, { seen });
      addEventListener('scroll', () => seen.push(scrollY));
    });
    await page.mouse.move(400, 200);
    await page.mouse.wheel(0, 200);
    expect(await rest(page)).toBe(200);
    const between = await page.evaluate(() => (window as unknown as { seen: number[] }).seen.filter((v) => v > 5 && v < 195).length);
    expect(between).toBeGreaterThan(3);
  });

  test.describe('touch', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });
    test('one swipe moves one stop', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('html.snap')).toBeAttached();
      const cdp = await page.context().newCDPSession(page);
      const swipe = async (from: number, to: number) => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: from }] });
        for (let i = 1; i <= 8; i++) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: from + ((to - from) * i) / 8 }] });
          await page.waitForTimeout(16);
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      };
      await swipe(600, 350);
      expect(await rest(page)).toBe(780);
      await swipe(600, 350);
      expect(await rest(page)).toBe(1560);
      await swipe(300, 550);
      expect(await rest(page)).toBe(780);
    });
  });
});

test.describe('contact', () => {
  for (const [width, height] of [[1440, 820], [1024, 768], [1093, 506], [390, 780], [360, 640]]) {
    test(`everything sits on the visor at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await expect(page.locator('html.snap')).toBeAttached();
      await page.locator('nav a[href="#contact"]').click();
      await expect(page.locator('.end.lit')).toBeAttached();
      await page.waitForTimeout(1500);
      const out = await page.evaluate(() => {
        const g = document.querySelector('.glass')!.getBoundingClientRect();
        return [...document.querySelectorAll('.v h2, .v p, .mail .roll, .acts > *')].filter((e) => {
          const b = e.getBoundingClientRect();
          return b.left < Math.max(g.left, 0) || b.right > Math.min(g.right, innerWidth) || b.top < g.top || b.bottom > g.bottom;
        }).length;
      });
      expect(out).toBe(0);
    });
  }

  test('copies the email and says so', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await expect(page.locator('html.snap')).toBeAttached();
    await page.locator('nav a[href="#contact"]').click();
    await expect(page.locator('.end.lit')).toBeAttached();
    await page.getByRole('button', { name: 'Copy email' }).click();
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(site.email);
    await expect(page.locator(`a[href="mailto:${site.email}"]`)).toBeVisible();
  });
});
