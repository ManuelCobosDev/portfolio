import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const pages = [
  '/',
  '/en/',
  '/cv/',
  '/en/cv/',
  '/proyectos/lpic/',
  '/proyectos/portfolio/',
  '/en/projects/lpic/',
  '/en/projects/portfolio/',
];

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
}

test.describe('design tokens and structure', () => {
  test('editorial palette resolves in both themes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 242, 233)');
    await expect(page.locator('.hero-actions .button--primary')).toHaveCSS('background-color', 'rgb(65, 69, 143)');
    await expect(page.locator('.hero-actions .button--primary')).toHaveCSS('color', 'rgb(255, 254, 248)');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(21, 23, 34)');
    await expect(page.locator('body')).toHaveCSS('color', 'rgb(244, 242, 233)');
    await expect(page.locator('.hero-actions .button--primary')).toHaveCSS('background-color', 'rgb(194, 198, 255)');
    await expect(page.locator('.contact-section .button--primary')).toHaveCSS('background-color', 'rgb(194, 198, 255)');
  });

  test('title, section and copy use the editorial hierarchy', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await settle(page);
    await expect(page.locator('main h1')).toHaveCSS('font-size', '100px');
    await expect(page.locator('#proyectos h2')).toHaveCSS('font-family', /Instrument Serif/);
    await expect(page.locator('#sobre-mi p').first()).toHaveCSS('font-size', '17px');
  });

  test('fonts actually load', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    const ok = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('600 16px "Manrope Variable"') && document.fonts.check('500 16px "JetBrains Mono"');
    });
    expect(ok).toBe(true);
  });

  test('header is 64px, sticky and solid', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('header').first();
    const box = await header.boundingBox();
    expect(Math.round(box!.height)).toBe(64);
    expect(await header.evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
    expect(await header.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(244, 242, 233)');
  });

  test('container is 1200px and centred at 1920px', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto('/');
    const box = await page.locator('.shell').first().boundingBox();
    expect(Math.round(box!.width)).toBe(1200);
    expect(Math.round(box!.x)).toBe(Math.round((1920 - 1200) / 2));
  });

  test('no forbidden styling in computed styles', async ({ page }) => {
    await page.goto('/');
    const bad = await page.evaluate(() => {
      const issues: string[] = [];
      for (const el of Array.from(document.querySelectorAll<HTMLElement>('*'))) {
        if (el.closest('[data-lockup]')) continue;
        const s = getComputedStyle(el);
        if (s.backgroundImage !== 'none' && s.backgroundImage.includes('gradient'))
          issues.push(`gradient: ${el.className}`);
        if (s.backdropFilter && s.backdropFilter !== 'none') issues.push(`backdrop-filter: ${el.className}`);
        if (s.filter && s.filter.includes('blur')) issues.push(`blur: ${el.className}`);
      }
      return [...new Set(issues)];
    });
    expect(bad).toEqual([]);
  });

  test('built CSS has no gradients, blur or backdrop-filter', async () => {
    const html = readFileSync(path.join(root, 'dist', 'index.html'), 'utf-8');
    const css = (html.match(/<style[^>]*>([\s\S]*?)<\/style>/g) ?? []).join('');
    expect(css).not.toContain('gradient(');
    expect(css).not.toContain('backdrop-filter');
    expect(css).not.toContain('filter: blur');
  });
});

test.describe('interactions', () => {
  test('no nav link is current at the top of the page', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    expect(await page.locator('nav[aria-label] a[aria-current]').count()).toBe(0);
  });

  test('aria-current follows scrolling', async ({ page }) => {
    await page.goto('/');
    await page.locator('#contacto').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const current = await page.locator('nav[aria-label] a[aria-current]').first().getAttribute('href');
    expect(current).toContain('#contacto');
  });

  test('active navigation clears when returning above the first tracked section', async ({ page }) => {
    await page.goto('/');
    await page.locator('#contacto').scrollIntoViewIfNeeded();
    await expect(page.locator('header nav:visible a[aria-current]')).toHaveAttribute('href', '/#contacto');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(page.locator('header nav:visible a[aria-current]')).toHaveCount(0);
  });

  test('page scrolling is smooth unless reduced motion is requested', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('html').evaluate((element) => getComputedStyle(element).scrollBehavior)).toBe('smooth');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await page.locator('html').evaluate((element) => getComputedStyle(element).scrollBehavior)).toBe('auto');
  });

  test('deep link /#contacto marks the section', async ({ page }) => {
    await page.goto('/#contacto');
    await expect(page.locator('#contacto')).toBeInViewport({ ratio: 0.2 });
    await page.waitForTimeout(300);
    const current = await page.locator('nav[aria-label] a[aria-current]').first().getAttribute('href');
    expect(current).toContain('#contacto');
  });

  test('period follows the external link with no gap', async ({ page }) => {
    await page.goto('/');
    const first = await page.evaluate(() => {
      const a = [...document.querySelectorAll('a')].find(
        (el) =>
          el.querySelector('svg') &&
          el.textContent?.includes('LinkedIn') &&
          el.closest('p')?.textContent?.includes('verificar'),
      );
      return a?.nextSibling?.nodeType === 3 ? (a.nextSibling.textContent?.charAt(0) ?? '') : 'not-text';
    });
    expect(first).toBe('.');
    const underline = await page.evaluate(() => {
      const icon = document.querySelector('p .external-icon');
      return icon ? getComputedStyle(icon).textDecorationLine : 'none';
    });
    expect(underline).toBe('none');
  });

  test('footer language link has lang, hreflang and its own language', async ({ page }) => {
    for (const [url, name, code] of [
      ['/', 'English', 'en'],
      ['/en/', 'Español', 'es'],
    ] as const) {
      await page.goto(url);
      const link = page.locator('footer a[hreflang]');
      await expect(link).toHaveAttribute('lang', code);
      await expect(link).toHaveAttribute('hreflang', code);
      await expect(link).toHaveText(name);
    }
  });

  test('every internal link resolves with HTTP 200', async ({ page, request, baseURL }) => {
    const origin = baseURL ?? 'http://localhost:4321';
    const paths = new Set<string>();
    for (const url of pages) {
      await page.goto(url);
      const hrefs = await page.$$eval('a[href^="/"]', (els) => els.map((e) => e.getAttribute('href')!));
      for (const href of hrefs) paths.add(new URL(href, origin).pathname);
    }
    for (const p of [...paths].sort()) {
      const res = await request.get(new URL(p, origin).href);
      expect(res.status(), `${p} resolves`).toBeLessThan(400);
    }
  });

  test('mobile menu opens, closes with Escape and returns focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/');
    const summary = page.locator('details[data-menu] summary');
    await summary.click();
    await expect(page.locator('details[data-menu]')).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');
    await expect(page.locator('details[data-menu]')).not.toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('SUMMARY');
  });

  test('theme toggle survives localStorage being blocked', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('blocked');
        },
      });
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await page.locator('button[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(errors).toEqual([]);
  });
});

test.describe('motion', () => {
  test('reduced motion stops all animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    expect(running).toBe(0);
  });

  test('h1, lead and portrait are not animated', async ({ page }) => {
    await page.goto('/');
    const names = await page.evaluate(() => {
      const grab = (sel: string) => {
        const el = document.querySelector(sel);
        return el ? getComputedStyle(el).animationName : 'missing';
      };
      return {
        h1: grab('main h1'),
        lead: grab('.hero-summary'),
        img: grab('.hero-portrait img'),
      };
    });
    expect(names.h1).toBe('none');
    expect(names.lead).toBe('none');
    expect(names.img).toBe('none');
  });

  test('actions are readable during the first paint', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.hero-actions .button--primary')).toHaveCSS('opacity', '1');
    await expect(page.locator('.hero-actions .button--secondary')).toHaveCSS('opacity', '1');
  });
});
