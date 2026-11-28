# udaykiranch2.github.io/portfolio

Personal site of Uday Kiran Challapalli — experience, engineering case studies and (eventually) technical notes.
Static Astro site deployed to GitHub Pages under `/portfolio/`.

Design and content rules: [`docs/Portfolio_Codex_Design_Spec.md`](docs/Portfolio_Codex_Design_Spec.md) ·
build decisions: [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md).

## Stack

| | |
|---|---|
| Framework | Astro 6 (static output), TypeScript strict |
| Content | MDX content collections with Zod schemas (`src/content.config.ts`) |
| Styling | Tailwind CSS 4 + design tokens in `src/styles/global.css` |
| Fonts | Geist Sans / Geist Mono, self-hosted (`src/assets/fonts`, SIL OFL 1.1; notice in `public/fonts`) |
| JavaScript | Theme toggle, TOC highlight, hero terminal, and one React island (EmailJS contact form) |
| Tests | Playwright smoke tests + axe accessibility checks (`tests/`) |

Astro 6.4 is used because Astro 7 requires Node ≥ 22.23.4. Upgrade by bumping `astro` and the `@astrojs/*`
integrations together once Node is updated.

## Run locally

```bash
npm install
cp .env.example .env        # optional: EmailJS keys for the contact form
npm run dev                 # http://localhost:4321/portfolio/
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Static build into `dist/` |
| `npm run preview` | Serve `dist/` at `http://127.0.0.1:4321/portfolio/` |
| `npm run check` | Astro + TypeScript diagnostics |
| `npm run lint` | ESLint (TS + Astro) |
| `npm run test:e2e` | Playwright: routes, links, overflow at 360–1440px in both themes, keyboard, axe |
| `npm run verify` | All of the above, in order |
| `npm run og` | Regenerate social images in `public/og*.png` |
| `npm run deploy` | Build and push `dist/` to the `gh-pages` branch |

First time running tests: `npx playwright install chromium`.

## Editing content

**Personal details, experience, education, strengths** — `src/data/profile.ts`. It is the single source for the
homepage, about page, footer and structured data. Only add facts that appear on the resume or have been confirmed.

**Resume link** — hidden while `profile.resumeUrl` is `null`. To publish one, put the PDF in `public/` and set
`resumeUrl: 'resume.pdf'` (or an absolute URL). The link then appears in the header, hero, about page and footer.

**Projects** — one MDX file per project in `src/content/projects/`. Frontmatter is validated at build time, and the
homepage cards, `/projects/` and the case-study pages all read from it. The MDX body becomes the "Design notes"
section. A new project also needs a diagram key (`diagram:`), an architecture component in
`src/components/diagrams/`, an entry in the `diagrams` map in `src/layouts/CaseStudyLayout.astro` and a card artwork
variant in `ProjectArt.astro`.

## Keeping status and evidence honest

The schema enforces the basics: a `planned` project can't list benchmarks, and a `completed` project must link a
repository. Beyond that:

1. **Status** — `planned` until code exists; `in-progress` once the first milestone is underway; `completed` only
   when the repository is public and the milestones' acceptance criteria are met. Update `updatedAt` every time.
2. **Milestones** — set each to `not-started`, `in-progress` or `done`. The progress line and "Next step" are derived
   from these.
3. **Architecture** — keep `architecture.state: proposed` until the diagram matches what was actually built; then
   switch to `implemented` and edit the diagram if the design changed.
4. **Tests** — mark a test `passing` only when it runs in CI. Planned tests are labelled as such on the page.
5. **Benchmarks** — add an entry only with `workload`, `hardware`, `measuredAt` and a `source` URL to the raw output.
   The "Measured results" section replaces the "Evidence plan" automatically once one exists.
6. **Repo / demo** — add `repo:` / `demo:` only when the link is public. Buttons appear automatically.
7. Run `npm run og` if the title, tagline or status changed, so link previews match.

## Publishing writing

Notes live in `src/content/writing/`. Copy `_template.mdx` (files starting with `_` are ignored), write the note,
get it reviewed, then set `draft: false`. Until at least one note is published, the Writing link, homepage section,
RSS feed and sitemap entry stay hidden and `/writing/` is `noindex`. Publishing the first note enables all of them.
Never back-date `publishedAt`.

## Deployment

The site is served from the `gh-pages` branch (Pages → "Deploy from a branch"). Two equivalent ways to publish:

- **Local:** `npm run deploy` — builds with the keys in `.env` and pushes `dist/` (including `.nojekyll`, required
  so GitHub Pages serves the `_astro/` folder) to `gh-pages`.
- **GitHub Actions:** run the **Deploy to GitHub Pages** workflow manually (Actions tab). It typechecks, lints, builds,
  runs the test suite and publishes to the same branch. Set `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`
  and `VITE_EMAILJS_PUBLIC_KEY` as repository **variables** first; without them the contact section shows an email
  link instead of the form.

CI (`.github/workflows/ci.yml`) runs the same checks on every push and pull request but never deploys.

**Rollback:** every deploy is one commit on `gh-pages`. To roll back, either redeploy an older `main` commit, or reset
the branch: `git push origin <good-gh-pages-sha>:gh-pages --force` (find the SHA with
`git log origin/gh-pages`). The pre-redesign site is preserved on the local branch `backup/pre-redesign`.

## Credits and licences

- Code: GPL-3.0 (see `LICENSE`).
- Geist and Geist Mono © Vercel, SIL Open Font License 1.1 — notice in `public/fonts/Geist-OFL-LICENSE.txt`.
- Icons are hand-drawn in the style of Lucide (ISC); brand marks are simplified glyphs.
- Diagrams are original. Reference sites listed in the design spec informed principles only; no code was copied.
