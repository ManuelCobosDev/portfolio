import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const name = 'Manuel-Cobos-Solis-CV.pdf';
const pdfPath = '/cv/Manuel-Cobos-Solis-CV-ae560ece.pdf';

test.describe('CV PDF', () => {
  for (const route of ['/cv/', '/en/cv/']) {
    test(`download button returns the CV PDF on ${route}`, async ({ page }) => {
      await page.goto(route);
      const link = page.locator('a[download="Manuel-Cobos-Solis-CV.pdf"]').first();
      await expect(link).toBeVisible();
      const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
      expect(download.suggestedFilename()).toBe(name);
      const file = await download.path();
      expect(readFileSync(file!).subarray(0, 4).toString('latin1')).toBe('%PDF');
    });

    test(`print link opens the CV PDF on ${route}`, async ({ page, request }) => {
      await page.goto(route);
      const link = page.locator('[data-print-pdf]');
      await expect(link).toHaveAttribute('href', pdfPath);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
      const response = await request.get(pdfPath);
      expect(response.ok()).toBe(true);
      expect((await response.body()).subarray(0, 4).toString('latin1')).toBe('%PDF');
    });
  }

  test('footer links to the CV PDF in each language', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer a[download="Manuel-Cobos-Solis-CV.pdf"]')).toHaveCount(1);
    await page.goto('/en/');
    await expect(page.locator('footer a[download="Manuel-Cobos-Solis-CV.pdf"]')).toHaveCount(1);
  });
});
