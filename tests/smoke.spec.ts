import { expect, test } from '@playwright/test';
import { experience, projects } from '../app/content';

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
