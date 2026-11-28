// Renders the 1200×630 social images into public/ using Playwright.
// Run after changing a project's title, tagline or status:
//   npm run og
import { chromium } from '@playwright/test';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Inline as data URLs: pages created with setContent cannot load file:// fonts.
const font = (f) => `data:font/woff2;base64,${readFileSync(path.join(root, 'src/assets/fonts', f)).toString('base64')}`;

const field = (src, name) => src.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim();
const projects = readdirSync(path.join(root, 'src/content/projects'))
  .filter((f) => f.endsWith('.mdx') && !f.startsWith('_'))
  .map((f) => {
    const src = readFileSync(path.join(root, 'src/content/projects', f), 'utf8');
    return {
      slug: f.replace(/\.mdx$/, ''),
      title: field(src, 'title'),
      tagline: field(src, 'tagline'),
      status: field(src, 'status'),
    };
  });

const statusText = { planned: 'Planned', 'in-progress': 'In progress', completed: 'Completed' };

function card({ eyebrow, title, subtitle, status }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face { font-family: Geist; src: url('${font('Geist-Variable.woff2')}'); font-weight: 100 900; }
    @font-face { font-family: 'Geist Mono'; src: url('${font('GeistMono-Variable.woff2')}'); font-weight: 100 900; }
    * { margin: 0; box-sizing: border-box; }
    body { width: 1200px; height: 630px; background: #0c0e10; color: #f1f3f5; font-family: Geist;
      padding: 72px 80px; display: flex; flex-direction: column; justify-content: space-between;
      background-image: radial-gradient(#2b3036 1px, transparent 1px); background-size: 24px 24px; }
    .top { display: flex; justify-content: space-between; align-items: center; }
    .mark { font-family: 'Geist Mono'; font-weight: 600; font-size: 34px; letter-spacing: -0.02em; }
    .mark span { color: #5ee0ab; }
    .eyebrow { font-family: 'Geist Mono'; font-size: 24px; color: #9da6b2; }
    h1 { font-size: 76px; line-height: 1.04; letter-spacing: -0.035em; font-weight: 600; max-width: 980px; }
    p { margin-top: 24px; font-size: 32px; color: #9da6b2; max-width: 960px; line-height: 1.35; }
    .status { display: inline-flex; align-items: center; gap: 12px; font-family: 'Geist Mono'; font-size: 24px;
      color: #e8b45c; border: 1.5px solid #e8b45c66; background: #e8b45c14; border-radius: 999px; padding: 8px 20px; }
    .status::before { content: ''; width: 12px; height: 12px; border-radius: 50%; border: 2px solid #e8b45c; }
    .foot { display: flex; justify-content: space-between; align-items: center; font-family: 'Geist Mono';
      font-size: 22px; color: #9da6b2; border-top: 1px solid #2b3036; padding-top: 28px; }
  </style></head><body>
    <div class="top"><div class="mark">uk<span>.</span></div><div class="eyebrow">${eyebrow}</div></div>
    <div><h1>${title}</h1><p>${subtitle}</p></div>
    <div class="foot"><span>Uday Kiran Challapalli · Bengaluru</span>
      ${status ? `<span class="status">${statusText[status]}</span>` : '<span>udaykiranch2.github.io/portfolio</span>'}</div>
  </body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
mkdirSync(path.join(root, 'public/og'), { recursive: true });

async function render(html, out) {
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'public', out), type: 'png' });
  console.log('wrote public/' + out);
}

await render(
  card({
    eyebrow: 'Engineering journal',
    title: 'Building reliable software and distributed systems.',
    subtitle: 'Software engineer — Java, Spring Boot and distributed systems.',
  }),
  'og.png',
);
for (const p of projects) {
  await render(
    card({ eyebrow: 'Case study', title: p.title, subtitle: p.tagline, status: p.status }),
    `og/${p.slug}.png`,
  );
}
await browser.close();
