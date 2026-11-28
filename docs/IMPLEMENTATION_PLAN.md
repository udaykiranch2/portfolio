# Engineering Journal — implementation plan

Companion to `Portfolio_Codex_Design_Spec.md`. Records the audit, the decisions taken and the build order.

## 1. Audit (phase 1)

| Area | Finding | Consequence |
|---|---|---|
| Stack | Vite + React 18 SPA with MUI, three.js, tsparticles, Vanta, framer-motion. Working tree already stripped to an EmailJS-only form. | Nothing worth migrating component-wise. Replace with Astro (static, zero-JS by default) — the trade-off is trivial because the remaining code is ~60 lines. |
| Deployment | `npm run deploy` → `gh-pages -d dist` pushes to the `gh-pages` branch. No CNAME. Base path `/portfolio/`. | Keep this exact mechanism. Astro emits `_astro/`, which Jekyll hides, so ship `public/.nojekyll` and publish with `--dotfiles`. Add a manual-only Actions workflow that uses the same branch, so Pages settings don't change. |
| Identity | Old config: name, email, GitHub, LinkedIn, X, phone, location. | Phone dropped (owner decision). Email, GitHub, LinkedIn, X kept. |
| Experience | Old site had none. Latest resume (Jul 2026): Mindstack Solutions Pvt Ltd, Full Stack Developer, Jul 2024 – Present; B.Tech ECE 2020–2024, Sri Venkateswara College of Engineering, Tirupati. | Experience content uses resume wording only. No metrics invented. |
| Projects | Old cards (e-commerce, task manager) had `#` links and inflated copy. GitHub has no FlowForge / StrataDB / PulseStream repos. FinTrack / DocuChat have no public repos. | Old cards removed. The three systems projects ship as **Planned**, with no repo links. FinTrack / DocuChat omitted (owner decision). |
| Resume | PDF contains phone number. | Resume link hidden; one config field (`profile.resumeUrl`) enables it later. |
| Contact | EmailJS form (service/template/public key in `.env`). | Kept as the only React island, hydrated on visibility; mailto fallback when keys are absent. |
| Assets | AI avatar, project screenshots. | Not reused. New original SVG diagrams and a generated social image. |

Backup: local branch `backup/pre-redesign` points at the last commit of the old site (`747a3dc`).

## 2. Stack decisions

- **Astro 6.4.8** — Astro 7 requires Node ≥ 22.23.4; this machine runs 22.16.0. 6.4.8 is the newest release compatible with the local toolchain; upgrading later is a dependency bump.
- `@astrojs/mdx` 6.0.3, `@astrojs/react` 5.0.7 (EmailJS island only), `@astrojs/sitemap`, `@astrojs/rss`.
- Tailwind CSS 4 via `@tailwindcss/vite`, tokens declared in CSS (`@theme`) plus a small set of hand-written component styles where utilities would be noisy.
- TypeScript 5.9 strict (`@astrojs/check` does not support TS 7 yet).
- Geist Sans + Geist Mono variable WOFF2, self-hosted from the `geist` package, OFL-1.1 notice in `public/fonts/`.
- Icons: hand-drawn inline SVG (Lucide has no brand icons; only ~8 icons needed).
- Tests: Playwright (routes, both themes, 5 viewports, overflow, keyboard), `@axe-core/playwright`, Lighthouse on `astro preview`.

## 3. Information architecture

```
/                       overview: hero, experience, selected projects, strengths, contact
/projects/              all projects with status and stack
/projects/flowforge/    case study
/projects/stratadb/     case study
/projects/pulsestream/  case study
/writing/               index (honest empty state; hidden from nav until a post exists)
/writing/[slug]/        MDX articles (none yet)
/about/                 longer bio, experience detail, education, working principles
/404
sitemap-index.xml, robots.txt, rss.xml (only generated when posts exist)
```

## 4. Content model

`src/content.config.ts` — Zod-validated collections; malformed content fails the build.

- `projects` (MDX): title, tagline, summary, status (`planned | in-progress | completed`), updatedAt, order, stack (core / optional), problem, constraints, goals, nonGoals, architecture (`proposed | implemented`, summary, components, text-equivalent flow), decisions (decision / alternative / rationale), milestones (scope, acceptance, status), tests (planned vs passing), evidencePlan, benchmarks (optional; each requires workload, hardware, date, source), limitations, references, repo?, demo?. MDX body = design narrative.
- `writing` (MDX): title, description, publishedAt, updatedAt?, tags, draft.
- `src/data/profile.ts`: identity, links, experience, education, strengths. Single source for home, about, footer, JSON-LD.

Rules enforced in templates: no repo button without `repo`; "Measured results" renders only when `benchmarks` is non-empty; status badge text always visible.

## 5. Design system — "Engineering Journal"

- Tokens per spec (dark default follows system; light theme warm white). Contrast verified by script, not assumed.
- Editorial devices: mono section indices (`01 — Experience`), figure captions (`Fig. 1`), hairline rules, date-first experience rows.
- 1120px container, 760px article measure, 12-column grid at ≥ 1024px, spacing scale 4…96.
- Fluid type with `clamp()`; hero heading caps around 56px.
- Motion: 150–250ms colour/border transitions only; disabled under `prefers-reduced-motion`.
- Theme: inline head script sets `data-theme` before paint; toggle persists to `localStorage`; "system" honoured until the visitor chooses.

## 6. Diagrams

Original inline SVG components, colours from CSS variables so they work in both themes, each with `<title>`/`<desc>` and a visible text equivalent:

1. FlowForge architecture (API → orchestrator → PostgreSQL state + outbox → relay → Kafka → workers → completion → orchestrator).
2. FlowForge fan-out / fan-in DAG (validate → payment ∥ inventory → ship).
3. StrataDB write and read path (client → TCP/NIO → command processor → WAL + MemTable → SSTables with sparse index / Bloom filter → compaction).
4. PulseStream pipeline (producers → ingestion API → Kafka → Flink → ClickHouse / alerts / object storage, with late-event side output).
5. Compact card artwork for each project (decorative, `aria-hidden`).

## 7. Build order

1. Scaffold Astro, fonts, tokens, base layout, theme script, header/footer, skip link.
2. Profile data + homepage sections.
3. Content schema, three project MDX files, diagrams, case-study layout with sticky TOC (collapsible on mobile).
4. Projects index, about, writing shell, 404, RSS/sitemap/robots, SEO + JSON-LD, social image.
5. EmailJS island.
6. Deployment: `.nojekyll`, `deploy` script, manual Actions workflow, CI workflow.
7. Verification: `astro check`, lint, build, Playwright (360/390/768/1024/1440 × light/dark), axe, link check, Lighthouse; screenshot review and fixes.
8. README (run, edit projects, publish writing, deploy/rollback, evidence maintenance) and final report. **No deploy or push without approval.**
