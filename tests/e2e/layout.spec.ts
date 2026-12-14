import { test, expect } from '@playwright/test';

test.describe('hero and navigation', () => {
  for (const width of [900, 1280, 1440, 1920, 2560]) {
    test(`hero preserves the project entry point at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await expect(page.locator('.hero-actions .button--primary')).toBeInViewport();
      await expect(page.locator('#proyectos h2')).toBeInViewport();
      const portrait = page.locator('.hero-portrait img');
      await expect(portrait).toBeVisible();
      await expect(portrait).toHaveJSProperty('complete', true);
      expect(await portrait.evaluate((image: HTMLImageElement) => image.currentSrc)).toMatch(
        /profile-(480|800)\.webp$/,
      );
    });
  }

  test('desktop navigation puts projects ahead of experience and the CV', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const links = page.locator('header nav:visible a');
    expect(await links.allInnerTexts()).toEqual(['Proyectos', 'Experiencia', 'CV', 'Contacto']);
  });

  test('definition labels in the CV use Manrope', async ({ page }) => {
    await page.goto('/cv/');
    const labels = page.locator('dt');
    expect(await labels.count()).toBeGreaterThan(0);
    for (const label of await labels.all()) await expect(label).toHaveCSS('font-family', /Manrope/);
  });
});

test.describe('stack strip', () => {
  test('icons render and cells tile with single-line borders', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const result = await page.evaluate(() => {
      const strip = document.querySelector('[data-stack-strip]') as HTMLElement;
      const cells = Array.from(strip.children) as HTMLElement[];
      const container = getComputedStyle(strip);
      const issues: string[] = [];
      for (const cell of cells) {
        const style = getComputedStyle(cell);
        if (parseFloat(style.borderRightWidth) < 1) issues.push('cell without right border');
        if (parseFloat(style.borderBottomWidth) < 1) issues.push('cell without bottom border');
        if (parseFloat(style.borderTopWidth) > 0) issues.push('cell with doubled top border');
        if (parseFloat(style.borderLeftWidth) > 0) issues.push('cell with doubled left border');
      }
      const icons = Array.from(strip.querySelectorAll('svg')).map((svg) => svg.getBoundingClientRect());
      return {
        cells: cells.length,
        icons: icons.length,
        empty: icons.filter((rect) => rect.width < 1 || rect.height < 1).length,
        issues: [...new Set(issues)],
        containerTop: container.borderTopWidth,
        containerLeft: container.borderLeftWidth,
      };
    });
    expect(result.cells).toBe(10);
    expect(result.icons).toBe(10);
    expect(result.empty).toBe(0);
    expect(result.issues).toEqual([]);
    expect(result.containerTop).toBe('1px');
    expect(result.containerLeft).toBe('1px');
  });

  for (const columns of [2, 3, 4]) {
    test(`cells stay adjacent with ${columns} columns`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/');
      const issues = await page.evaluate((cols) => {
        const strip = document.querySelector('[data-stack-strip]') as HTMLElement;
        strip.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
        const cells = Array.from(strip.children) as HTMLElement[];
        const rects = cells.map((cell) => cell.getBoundingClientRect());
        const found: string[] = [];
        for (let i = 0; i < rects.length; i += 1) {
          const row = Math.floor(i / cols);
          const column = i % cols;
          if (column > 0 && Math.abs(rects[i].left - rects[i - 1].right) > 1) found.push('horizontal gap');
          if (row > 0 && Math.abs(rects[i].top - rects[i - cols].bottom) > 1) found.push('vertical gap');
          if (rects[i].width < 1 || rects[i].height < 1) found.push('empty cell');
        }
        strip.style.gridTemplateColumns = '';
        return [...new Set(found)];
      }, columns);
      expect(issues).toEqual([]);
    });
  }

  test('strip borders stay visible in both themes', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      const colors = await page.$$eval('[data-stack-strip] > *', (cells) =>
        cells.map((cell) => getComputedStyle(cell).borderRightColor),
      );
      for (const color of colors) expect(color).not.toBe('rgba(0, 0, 0, 0)');
    }
  });
});

test.describe('stray strips and reveal robustness', () => {
  for (const scheme of ['light', 'dark'] as const) {
    test(`the footer ends flush with the document (${scheme})`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await page.screenshot({ path: testInfo.outputPath(`home-${scheme}.png`), fullPage: true });
      const result = await page.evaluate(() => {
        const footer = document.querySelector('footer') as HTMLElement;
        const html = getComputedStyle(document.documentElement);
        const body = getComputedStyle(document.body);
        return {
          scrollHeight: document.documentElement.scrollHeight,
          footerBottom: Math.round(footer.getBoundingClientRect().bottom + window.scrollY),
          htmlMargin: html.margin,
          bodyMargin: body.margin,
          bodyBackground: body.backgroundColor,
          widths: {
            scroll: document.documentElement.scrollWidth,
            client: document.documentElement.clientWidth,
          },
        };
      });
      expect(result.htmlMargin).toBe('0px');
      expect(result.bodyMargin).toBe('0px');
      expect(result.bodyBackground).not.toBe('rgba(0, 0, 0, 0)');
      expect(result.widths.scroll).toBeLessThanOrEqual(result.widths.client);
      expect(result.footerBottom).toBe(result.scrollHeight);
    });
  }

  test('no reveal animation on the CV or in print', async ({ page }) => {
    await page.goto('/cv/');
    expect(await page.locator('.reveal').count()).toBe(0);
    await page.emulateMedia({ media: 'print' });
    await page.goto('/cv/');
    const animated = await page.$$eval('.cv-doc *', (elements) =>
      elements.map((element) => getComputedStyle(element).animationName).filter((name) => name !== 'none'),
    );
    expect(animated).toEqual([]);
  });
});
