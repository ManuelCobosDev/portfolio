import { expect, test } from '@playwright/test';

const pages = ['/', '/en/', '/cv/', '/en/cv/'];
const widths = [320, 390, 768];

test.describe('mobile pass', () => {
  for (const width of widths) {
    test(`no overflow, tappable targets and legible text at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of pages) {
        await page.goto(path);
        const result = await page.evaluate(() => {
          const doc = document.documentElement;
          const targetSelector = 'button, summary, nav a, footer a, main a[download]';
          const small = Array.from(document.querySelectorAll<HTMLElement>(targetSelector))
            .filter((el) => {
              const rect = el.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0 && el.offsetParent !== null;
            })
            .filter((el) => {
              const rect = el.getBoundingClientRect();
              return rect.height < 43.5 || rect.width < 43.5;
            })
            .map(
              (el) =>
                `${el.tagName} "${el.textContent?.trim().slice(0, 18)}" ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`,
            );
          const tiny = Array.from(document.querySelectorAll<HTMLElement>('body *'))
            .filter((el) => !el.closest('[data-lockup]'))
            .filter((el) => {
              const hasText = Array.from(el.childNodes).some(
                (node) => node.nodeType === 3 && Boolean(node.textContent?.trim()),
              );
              if (!hasText) return false;
              const rect = el.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0 && el.offsetParent !== null;
            })
            .map((el) => ({
              el,
              size: parseFloat(getComputedStyle(el).fontSize),
              family: getComputedStyle(el).fontFamily,
            }))
            .filter(({ el, size, family }) => {
              const classes = el.getAttribute('class') ?? '';
              const isLabel = el.tagName === 'DT' || family.includes('Mono') || classes.includes('text-[13px]');
              return size < (isLabel ? 12.5 : 13.5);
            })
            .map(
              ({ el, size }) =>
                `${el.tagName}.${(el.getAttribute('class') ?? '').split(' ').slice(0, 2).join('.')} ${size}px`,
            );
          return { overflow: doc.scrollWidth > doc.clientWidth, small, tiny };
        });
        expect(result.overflow, `${path} overflows at ${width}px`).toBe(false);
        expect(result.small, `small targets on ${path} at ${width}px`).toEqual([]);
        expect(result.tiny, `tiny text on ${path} at ${width}px`).toEqual([]);
      }
      await page.screenshot({ path: testInfo.outputPath(`mobile-${width}.png`), fullPage: true });
    });
  }

  test('menu opens, closes with Escape and with a link click', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/');
    const menu = page.locator('details[data-menu]');
    const summary = menu.locator('summary');
    await summary.click();
    await expect(menu).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');
    await expect(menu).not.toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('SUMMARY');
    await summary.click();
    await menu.locator('a').first().click();
    await expect(menu).not.toHaveAttribute('open', '');
  });

  test('mobile hero leads straight to projects without downloading the portrait', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    const portraitRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/images/manuel-cobos-solis-profile-')) portraitRequests.push(request.url());
    });
    await page.goto('/');
    await expect(page.locator('.hero-portrait')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Proyectos seleccionados' })).toBeInViewport();
    await page.getByRole('link', { name: 'Ver proyectos', exact: true }).click();
    await expect(page).toHaveURL(/#proyectos$/);
    await expect(page.getByRole('link', { name: 'Ver caso LPIC-1' })).toBeInViewport();
    expect(portraitRequests).toEqual([]);
  });

  test('stack grid is two columns and dates precede their content', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/');
    const result = await page.evaluate(() => {
      const strip = document.querySelector('[data-stack-strip]') as HTMLElement;
      const experience = document.querySelector('#experiencia article') as HTMLElement;
      const educationRow = document.querySelector('#formacion .grid') as HTMLElement;
      return {
        columns: getComputedStyle(strip).gridTemplateColumns.trim().split(/\s+/).length,
        experience:
          experience.children[0].getBoundingClientRect().top <= experience.children[1].getBoundingClientRect().top,
        education:
          educationRow.children[0].getBoundingClientRect().top <= educationRow.children[1].getBoundingClientRect().top,
      };
    });
    expect(result.columns).toBe(2);
    expect(result.experience).toBe(true);
    expect(result.education).toBe(true);
  });

  test('CV identity precedes the PDF actions on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/cv/');
    const heading = await page.locator('main h1').boundingBox();
    const download = await page.locator('main a[download]').boundingBox();
    const print = await page.locator('[data-print-pdf]').boundingBox();
    expect(heading!.y).toBeLessThan(download!.y);
    expect(download!.y).toBeLessThan(print!.y);
    expect(download!.height).toBeGreaterThanOrEqual(44);
    expect(print!.height).toBeGreaterThanOrEqual(44);
  });
});
