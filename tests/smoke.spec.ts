import { test, expect, type Page } from '@playwright/test';
import { routes, viewports, themes } from './routes';

const BASE = '/portfolio/';

async function setTheme(page: Page, theme: string) {
  await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
}

test.describe('routes', () => {
  for (const route of routes) {
    test(`/${route} renders with SEO metadata and no console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));

      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/Uday Kiran Challapalli/);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(`https://udaykiranch2.github.io${BASE}${route}`);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/.+\.png$/);

      const ld = await page.locator('script[type="application/ld+json"]').textContent();
      expect(() => JSON.parse(ld ?? '')).not.toThrow();

      expect(errors).toEqual([]);
    });
  }

  test('unknown path serves the 404 page', async ({ page }) => {
    const res = await page.goto('does-not-exist/');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText(/doesn’t exist/);
  });
});

test.describe('internal links and assets', () => {
  test('every internal link, fragment and asset resolves', async ({ page, request }) => {
    const seen = new Set<string>();
    for (const route of routes) {
      await page.goto(route);
      const refs = await page.evaluate(() => {
        const out: string[] = [];
        document.querySelectorAll('a[href]').forEach((a) => out.push((a as HTMLAnchorElement).href));
        document
          .querySelectorAll('link[href], script[src], img[src]')
          .forEach((el) => out.push((el as HTMLLinkElement).href || (el as HTMLScriptElement).src));
        return out;
      });
      for (const ref of refs) {
        const url = new URL(ref);
        if (url.origin !== new URL(page.url()).origin) continue;
        expect(url.pathname.startsWith(BASE), `${ref} on /${route} is outside the base path`).toBe(true);
        const key = url.pathname + url.hash;
        if (seen.has(key)) continue;
        seen.add(key);
        const res = await request.get(url.pathname);
        expect(res.status(), `${url.pathname} (linked from /${route})`).toBe(200);
        if (url.hash.length > 1) {
          const target = await page.context().newPage();
          await target.goto(url.pathname);
          await expect(target.locator(url.hash), `fragment ${key}`).toHaveCount(1);
          await target.close();
        }
      }
    }
    for (const file of ['sitemap-index.xml', 'robots.txt', 'favicon.svg', 'og.png', 'fonts/Geist-OFL-LICENSE.txt']) {
      expect((await request.get(file)).status(), file).toBe(200);
    }
  });
});

test.describe('responsive layout', () => {
  for (const theme of themes) {
    for (const width of viewports) {
      test(`no horizontal overflow at ${width}px (${theme})`, async ({ page }) => {
        await setTheme(page, theme);
        await page.setViewportSize({ width, height: 900 });
        for (const route of routes) {
          await page.goto(route);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `/${route} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        }
      });
    }
  }
});

test.describe('interaction', () => {
  test('skip link moves focus to main content', async ({ page }) => {
    await page.goto('');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('theme toggle switches, persists across reloads and follows the system by default', async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: 'light' });
    const page = await ctx.newPage();
    await page.goto('/portfolio/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
    await ctx.close();
  });

  test('theme is applied before first paint (no flash)', async ({ page }) => {
    await setTheme(page, 'light');
    await page.addInitScript(() => {
      document.addEventListener('readystatechange', () => {
        if (document.readyState === 'interactive') {
          (window as unknown as { __early: string | undefined }).__early = document.documentElement.dataset.theme;
        }
      });
    });
    await page.goto('');
    expect(await page.evaluate(() => (window as unknown as { __early: string | undefined }).__early)).toBe('light');
  });

  test('case study TOC: sticky on desktop, collapsible on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('projects/stratadb/');
    await expect(page.locator('.toc-desktop')).toBeVisible();
    await expect(page.locator('.toc-mobile')).toBeHidden();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.toc-desktop')).toBeHidden();
    const toc = page.locator('.toc-mobile');
    await toc.locator('summary').click();
    await toc.getByRole('link', { name: 'Limitations & next steps' }).click();
    await expect(page).toHaveURL(/#limitations$/);
    await expect(toc).not.toHaveAttribute('open', '');
  });

  test('every diagram has an accessible name and a text description', async ({ page }) => {
    for (const slug of ['flowforge', 'stratadb', 'pulsestream']) {
      await page.goto(`projects/${slug}/`);
      const figures = page.locator('figure.figure');
      const count = await figures.count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const fig = figures.nth(i);
        await expect(fig.locator('svg[role="img"]')).toHaveAttribute('aria-labelledby', /.+/);
        await fig.locator('summary').click();
        await expect(fig.locator('details li').first()).toBeVisible();
      }
    }
  });

  test('completed projects link to their code, demos and verification', async ({ page }) => {
    const projects = [
      { slug: 'flowforge', demo: 'demo', measured: false },
      { slug: 'stratadb', demo: 'crash-recovery-demo', measured: true },
      { slug: 'pulsestream', demo: 'demo', measured: false },
    ];
    await page.goto('projects/');
    await expect(page.locator('.index-row .status')).toHaveText(projects.map(() => 'Status: Completed'));

    for (const { slug, demo, measured } of projects) {
      await page.goto(`projects/${slug}/`);
      const repo = `https://github.com/udaykiranch2/${slug}`;
      await expect(page.locator('.status').first()).toHaveText('Status: Completed');
      await expect(page.getByRole('link', { name: 'Repository', exact: true })).toHaveAttribute('href', repo);
      await expect(page.getByRole('link', { name: 'Demo', exact: true })).toHaveAttribute('href', `${repo}#${demo}`);
      await expect(page.getByRole('link', { name: 'GitHub Actions run' })).toHaveAttribute(
        'href',
        new RegExp(`^${repo}/actions/runs/\\d+$`),
      );
      await expect(page.locator('#results')).toHaveCount(measured ? 1 : 0);
      await expect(page.locator('#evidence')).toHaveCount(measured ? 0 : 1);

      if (measured) {
        await expect(page.locator('#results').getByRole('link', { name: '1,780 ops/s · 1.14 ms' })).toHaveAttribute(
          'href',
          /\/benchmarks\/results\/windows-native\.csv#L9$/,
        );
      }
    }
  });

  test('contact form renders with labelled fields', async ({ page }) => {
    await page.goto('#contact');
    const form = page.locator('#contact form');
    if ((await form.count()) === 0) {
      // Build without EmailJS keys: mailto fallback instead of a form.
      await expect(page.locator('#contact').getByText('isn’t configured')).toBeVisible();
      return;
    }
    await expect(form.getByLabel('Name')).toBeVisible();
    await expect(form.getByLabel('Email')).toBeVisible();
    await expect(form.getByLabel('Message')).toBeVisible();
    // Required-field validation blocks an empty submit (no network call).
    await form.getByRole('button', { name: 'Send message' }).click();
    expect(await form.getByLabel('Name').evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
  });

  test('hero terminal: intro, typed commands, chips, history and theme', async ({ page }) => {
    await page.goto('');
    const term = page.locator('[data-term]');
    const out = term.getByRole('log', { name: 'Terminal output' });
    // Intro runs `whoami` (instantly under reduced motion).
    await expect(out).toContainText('Uday Kiran Challapalli');
    const input = term.getByRole('textbox');

    await input.fill('projects');
    await input.press('Enter');
    for (const id of ['flowforge', 'stratadb', 'pulsestream']) {
      await expect(out.getByRole('link', { name: id, exact: true })).toBeVisible();
    }
    await expect(out.getByText('[completed]', { exact: true })).toHaveCount(3);

    await input.fill('rm -rf /');
    await input.press('Enter');
    await expect(out).toContainText('command not found: rm');

    await input.press('ArrowUp');
    await expect(input).toHaveValue('rm -rf /');
    await input.fill('');

    await term.getByRole('button', { name: 'contact' }).click();
    await expect(out.getByRole('link', { name: 'udaykiran.chal2@gmail.com' })).toBeVisible();

    await input.fill('theme light');
    await input.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await input.fill('clear');
    await input.press('Enter');
    await expect(out).not.toContainText('Uday Kiran Challapalli');
  });

  test('header and hero link to the contact form', async ({ page }) => {
    await page.goto('');
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator('#contact')).toBeInViewport();
  });
});
