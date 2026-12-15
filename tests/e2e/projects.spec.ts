import { expect, test } from '@playwright/test';

test('a recruiter can reach the LPIC-1 case, demo and source at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.locator('details[data-menu]');
  await menu.locator('summary').press('Enter');
  await menu.getByRole('link', { name: 'Proyectos' }).click();
  await expect(page).toHaveURL(/#proyectos$/);
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(page.locator('#proyectos')).toBeFocused();
  await page.getByRole('link', { name: 'Ver caso LPIC-1' }).click();
  await expect(page).toHaveURL(/\/proyectos\/lpic\/$/);
  await expect(page.getByRole('heading', { name: 'Aula Linux LPIC-1', level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: /Abrir la demo/ })).toHaveAttribute(
    'href',
    'https://lpic1.manuelcobos.dev/',
  );
  await expect(page.getByRole('link', { name: /Ver repositorio/ })).toHaveAttribute(
    'href',
    'https://github.com/ManuelCobosDev/lpic-1-study-guide',
  );
  await page.locator('header a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/en\/projects\/lpic\/$/);
  await expect(page.getByRole('heading', { name: 'Engineering decision' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to work' }).click();
  await expect(page).toHaveURL(/\/en\/#projects$/);
});

test('the portfolio case shows the current published view and links to the repository', async ({ page }) => {
  await page.goto('/en/projects/portfolio/');
  await expect(page.getByRole('heading', { name: 'This portfolio', level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: /View repository/ })).toHaveAttribute(
    'href',
    'https://github.com/ManuelCobosDev/portfolio',
  );
  await expect(page.getByRole('img', { name: /manuelcobos.dev homepage/ })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://manuelcobos.dev/en/projects/portfolio/',
  );
});

test('the 404 recovery page offers both language paths', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { name: 'Página no encontrada', level: 1 })).toBeVisible();
  await expect(page.locator('main a[href="/"]')).toBeVisible();
  await expect(page.locator('main a[href="/en/"]')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('link', { name: 'English homepage' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
});

test('project captures follow the selected theme and the page language', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en/projects/portfolio/');
  const capture = page.getByRole('img', { name: /manuelcobos.dev homepage/ });
  const selected = () => capture.evaluate((image: HTMLImageElement) => image.currentSrc);
  await expect.poll(selected).toMatch(/portfolio-v212-en-dark(?:-720)?\.webp$/);
  await page.locator('[data-theme-toggle]').click();
  await expect.poll(selected).toMatch(/portfolio-v212-en(?:-720)?\.webp$/);
  await page.reload();
  await expect.poll(selected).toMatch(/portfolio-v212-en(?:-720)?\.webp$/);
  await page.locator('header a[hreflang="es"]').click();
  await expect(page).toHaveURL(/\/proyectos\/portfolio\/$/);
  await expect
    .poll(() => page.locator('.case-figure img').evaluate((image: HTMLImageElement) => image.currentSrc))
    .toMatch(/portfolio-v212-es(?:-720)?\.webp$/);
});

test('project navigation scrolls to contact on the current case', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/proyectos/lpic/');
  await page.locator('header nav:visible').getByRole('link', { name: 'Contacto' }).click();
  await expect(page).toHaveURL(/\/proyectos\/lpic\/#contacto$/);
  await expect(page.getByRole('heading', { name: 'Hablemos' })).toBeInViewport();
});
