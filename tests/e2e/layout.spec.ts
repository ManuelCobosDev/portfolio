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
        /profile-(480|800)-[a-f0-9]{10}\.webp$/,
      );
      expect(
        await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth / image.naturalHeight),
      ).toBeCloseTo(0.75, 2);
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
  test('icons render in equal desktop tiles with deliberate gaps', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const result = await page.evaluate(() => {
      const strip = document.querySelector('[data-stack-strip]') as HTMLElement;
      const cells = Array.from(strip.children) as HTMLElement[];
      const issues: string[] = [];
      for (const cell of cells) {
        const style = getComputedStyle(cell);
        for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
          if (parseFloat(style[`border${side}Width` as keyof CSSStyleDeclaration] as string) < 1)
            issues.push(`cell without ${side.toLowerCase()} border`);
        }
      }
      const rects = cells.map((cell) => cell.getBoundingClientRect());
      const icons = Array.from(strip.querySelectorAll('svg')).map((svg) => svg.getBoundingClientRect());
      return {
        cells: cells.length,
        icons: icons.length,
        empty: icons.filter((rect) => rect.width < 1 || rect.height < 1).length,
        issues: [...new Set(issues)],
        columns: getComputedStyle(strip).gridTemplateColumns.split(' ').length,
        widths: rects.map((rect) => Math.round(rect.width)),
        heights: rects.map((rect) => Math.round(rect.height)),
        gap: parseFloat(getComputedStyle(strip).columnGap),
      };
    });
    expect(result.cells).toBe(10);
    expect(result.icons).toBe(10);
    expect(result.empty).toBe(0);
    expect(result.issues).toEqual([]);
    expect(result.columns).toBe(5);
    expect(new Set(result.widths).size).toBe(1);
    expect(new Set(result.heights).size).toBe(1);
    expect(result.gap).toBeGreaterThan(0);
  });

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

  test('fine pointer hover reveals distinct brand colors and resets afterward', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const java = page.locator('[data-stack-strip] .stack-tile').filter({ hasText: 'Java' });
    const spring = page.locator('[data-stack-strip] .stack-tile').filter({ hasText: 'Spring Boot' });
    const javaIcon = java.locator('svg');
    const springIcon = spring.locator('svg');
    const javaDefault = await javaIcon.evaluate((icon) => getComputedStyle(icon).color);
    const springDefault = await springIcon.evaluate((icon) => getComputedStyle(icon).color);
    await java.hover();
    await expect(javaIcon).toHaveCSS('color', 'rgb(231, 111, 0)');
    const javaHover = await javaIcon.evaluate((icon) => getComputedStyle(icon).color);
    await spring.hover();
    await expect(springIcon).toHaveCSS('color', 'rgb(109, 179, 63)');
    const springHover = await springIcon.evaluate((icon) => getComputedStyle(icon).color);
    expect(javaHover).not.toBe(javaDefault);
    expect(springHover).not.toBe(springDefault);
    expect(javaHover).not.toBe(springHover);
    await page.mouse.move(2, 2);
    await expect.poll(() => javaIcon.evaluate((icon) => getComputedStyle(icon).color)).toBe(javaDefault);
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
