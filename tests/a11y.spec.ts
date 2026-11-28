import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { routes, themes } from './routes';

for (const theme of themes) {
  for (const width of [390, 1440]) {
    test(`axe: no WCAG A/AA violations (${theme}, ${width}px)`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(route);
        // Open collapsibles so their contents are checked too.
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        const summary = results.violations.map(
          (v) => `${v.id} (${v.impact}): ${v.nodes.length}× — ${v.nodes[0]?.target.join(' ')}`,
        );
        expect(summary, `/${route}`).toEqual([]);
      }
    });
  }
}
