# Engineering Journal — Portfolio redesign specification

## Objective
Redesign https://udaykiranch2.github.io/portfolio/ as a mature, original, recruiter-friendly website for Uday Kiran Challapalli, a software engineer with approximately two years of Java/Spring Boot and React experience, moving toward backend and distributed systems engineering. Do not claim MAANG employment, unverified achievements or completed projects.

## References
- https://brittanychiang.com/ — hierarchy, concise experience and navigation.
- https://leerob.com/ — personal voice and technical writing.
- https://linear.app/ — restrained dark surfaces and precise borders.
- https://vercel.com/geist — typography and design tokens.
- https://ritvikellendula.dev/projects/website — engineering case study structure.
- https://github.com/JasonStys/portfolio-case-study-site — evidence-first case studies and static delivery.
- https://github.com/webrating/starfolio — Astro content architecture.
- https://github.com/techwithanirudh/portfolio — MDX and technical documentation.
- https://github.com/magicuidesign/portfolio — reusable portfolio primitives.
- https://minimal.gallery/ and https://land-book.com/ — editorial composition inspiration.
Use references for principles, not pixel-for-pixel copying. Check licenses before reusing code and preserve required notices.

## Codex execution instructions
Inspect existing repository, package manager, deployment workflow, resume, profile details and public assets first. Preserve verified identity, experience, education, contact links and useful content. Never invent dates, metrics, employers, links or project implementation. Keep a backup branch or commit before replacing the existing design. Present implementation plan then implement in small testable steps. Do not deploy or push without approval.

## Stack
Astro (current stable compatible release), TypeScript strict, Tailwind CSS, MDX/content collections, React only for genuinely interactive islands, Lucide icons, static SVG diagrams, locally hosted Geist Sans and Geist Mono fonts with license notices, GitHub Actions and GitHub Pages. No backend/database/auth required. Use existing package manager if practical. Configure site URL and base `/portfolio/`; use base-aware links/assets, trailing-slash-compatible output and static generated routes. Avoid external runtime calls. If existing stack is already suitable, explain migration trade-offs before replacing it.

## Design tokens
Dark background #0C0E10, surface #15181C, border #2B3036, muted text #9DA6B2, primary text #F1F3F5, accent #5EE0AB. Light theme: warm white #FAFAF8, surface #FFFFFF, border #DCDDD8, primary #181C20, muted #505A64, accent #126647. Verify contrast rather than assuming colors pass. Desktop max width 1120px, article 760px, spacing scale 4/8/12/16/24/32/48/64/96, radius 6–10px, subtle 150–250ms transitions. Fluid typography, large but not oversized hero, carefully aligned 12-column grid. No neon gradients, particles, typing effects, fake terminals, spinning icons, skill meters or scroll hijacking. Support system theme and persistent manual switch with no flash. Respect reduced motion.

## Sitemap
- `/` overview
- `/projects/` all engineering projects
- `/projects/flowforge/`
- `/projects/stratadb/`
- `/projects/pulsestream/`
- `/writing/` and `/writing/[slug]/` for real authored articles
- `/about/` optional expanded biography and experience
- public resume PDF only if approved and available; hide missing links
- 404 page, sitemap, robots, RSS when posts exist

## Homepage
Navigation: wordmark uk., Projects, Experience anchor, Writing, Resume (when available), theme switch. Hero: name, Software Engineer · Bengaluru, India, statement 'Building reliable software and distributed systems.' Short accurate bio, View projects, resume, social links. Experience should be visible early: two years of professional work is stronger evidence than planned projects; use verified role dates, responsibilities and outcomes. Selected engineering projects: three horizontal or stacked editorial cards with custom diagram artwork, project name, problem, stack, verified status, case-study link and GitHub only if real. Technical strengths grouped by demonstrated experience versus currently learning. Writing only published notes, or hide section until available. Footer with verified contacts. No fake availability, metrics or activity indicators.

## Project content model
Typed schema: slug, title, summary, status (planned/in-progress/completed), updatedAt, stack, problem, goals, nonGoals, architecture, decisions, milestones, tests, benchmarks, limitations, references, optional real repo/demo URLs. Separate planned architecture from implemented architecture. Omit unavailable evidence instead of filling placeholders. Homepage and details share one data source. Render case studies with breadcrumb, summary, status, diagram, sticky article TOC on desktop, problem/constraints, design, technical decisions and alternatives, implementation progress, correctness and failure testing, measured results (if verified), limitations and next steps. On mobile TOC collapses. Code blocks accessible and horizontally scrollable. Diagrams include text equivalents and accessible titles. Never publish employer code or customer data.

### FlowForge — durable workflow execution engine
Initial status: planned unless repository evidence proves development has begun. Java 25, Spring Boot (compatible release), Kafka, PostgreSQL, Maven, Docker Compose; React dashboard and gRPC optional; JUnit, Testcontainers, k6, OpenTelemetry, Prometheus/Grafana. Proposed architecture: API -> orchestrator (DAG validation, scheduler, state machine) -> PostgreSQL state/outbox -> Kafka -> workers -> completion events -> orchestrator. Leases, idempotency, retries/backoff, recovery and compensation. Show fan-out/fan-in DAG with custom SVG. Evidence: crash recovery demo, duplicate handling tests, real throughput/p99 latency with workload and hardware. Milestones: local execution, persistence, distributed workers, reliability, tests and observability. Do not imply exactly-once external effects without proof.

### StrataDB — persistent key-value database
Initial status: planned. Core Java 25, NIO, FileChannel, ByteBuffer, Maven, JUnit, JMH, JFR. Proposed diagram: TCP client -> command processor -> storage engine -> WAL + MemTable -> SSTables with sparse indices/Bloom filters/compaction. Start single node; optional three-node Raft only after durable local storage works. Milestones: in-memory commands, persistence/recovery, LSM, concurrency, benchmarks, optional replication. Evidence: restart tests, throughput, latency, write amplification, workload and fsync policy. Clearly document durability semantics and unsupported features.

### PulseStream — real-time event analytics
Initial status: planned. Java 21 or 25 based on verified Flink support, Spring Boot, Kafka, Flink, ClickHouse, optional MinIO/S3, Avro, Docker Compose. Proposed diagram: producers -> ingestion API -> Kafka -> Flink -> ClickHouse/alert service/object storage. Milestones: ingestion, event-time windows/watermarks, late events, checkpointing, replay, analytics. Evidence: end-to-end latency, throughput, recovery and deduplication under specified assumptions. Don't claim any measured result prematurely.

## Technical writing
Publish only original, reviewed notes; potential topics are DAG scheduling, transactional outbox, WAL recovery, Java virtual threads, Kafka consumer offsets and Flink watermarks. Use MDX, syntax highlighting, date and reading time, accessible headings, copy-code if useful. No fabricated publication dates or empty article cards.

## Suggested layout structure
```
src/components/{Header,Footer,Hero,Experience,ProjectCard,ArchitectureDiagram,ProjectStatus,ThemeToggle,ArticleTOC}.astro
src/layouts/{BaseLayout,CaseStudyLayout,ArticleLayout}.astro
src/content/projects/*.mdx
src/content/writing/*.mdx
src/content.config.ts
src/data/profile.ts
src/pages/index.astro
src/pages/projects/index.astro
src/pages/projects/[slug].astro
src/pages/writing/index.astro
src/pages/writing/[slug].astro
src/styles/global.css
public/
.github/workflows/deploy.yml
```
Adjust to chosen Astro version and existing repository conventions.

## Quality gates
- Responsive at 360, 390, 768, 1024 and 1440 pixels; no page overflow; verify both themes visually.
- Semantic navigation, heading hierarchy, skip link, focus states, keyboard access, accessible labels, WCAG AA contrast, reduced motion.
- Static build without secrets; validate all internal and external links, nested direct navigation under `/portfolio/`, asset paths and resume download.
- SEO title/description/canonical/Open Graph per page, real social image, sitemap and appropriate structured data using only verified facts.
- Run typecheck, lint, build and Playwright smoke tests; axe accessibility checks and Lighthouse on built site. Target 95+ performance/accessibility/SEO under documented test conditions, not a guarantee. Report actual results and unresolved warnings.
- Use optimized local assets, minimize JS and avoid third-party trackers by default.
- Provide README with running, editing projects, publishing writing, deployment/rollback and evidence/status maintenance.

## Delivery phases
1. Audit existing site and choose migration strategy.
2. Implement design tokens, responsive shell, navigation and homepage.
3. Implement shared case-study layout, content schema and all three honest project pages with original SVG diagrams.
4. Migrate verified personal details; remove obsolete novelty features; add writing shell and resume only if available.
5. Run checks, capture desktop/mobile previews, review visual hierarchy and fix issues.
6. Report changed files, commands, results, limitations and next steps. Await approval before publishing.

## Scope control
Prefer completing the portfolio within a few days; the infrastructure projects and interview preparation take priority. Do not turn this static portfolio into a fourth distributed systems project. The portfolio is a presentation layer for real evidence, not a substitute for building the projects.
