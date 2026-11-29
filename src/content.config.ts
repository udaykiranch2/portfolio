import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Projects are case studies. The schema is deliberately strict: evidence
 * (benchmarks, test results, repo links) is optional and is only rendered
 * when present, so nothing on the site is ever a placeholder.
 */
const status = z.enum(['planned', 'in-progress', 'completed']);
const progress = z.enum(['not-started', 'in-progress', 'done']);

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z
    .object({
      title: z.string(),
      tagline: z.string(),
      summary: z.string().max(320),
      status,
      updatedAt: z.coerce.date(),
      order: z.number().int(),
      /** Key of the diagram set in src/components/diagrams. */
      diagram: z.enum(['flowforge', 'stratadb', 'pulsestream']),
      stack: z.object({
        core: z.array(z.string()).min(1),
        optional: z.array(z.string()).default([]),
        /** Caveats about versions, e.g. "Java version depends on Flink support". */
        note: z.string().optional(),
      }),
      problem: z.string(),
      constraints: z.array(z.string()).default([]),
      goals: z.array(z.string()).min(1),
      nonGoals: z.array(z.string()).default([]),
      architecture: z.object({
        /** "proposed" until the implemented design matches the diagram. */
        state: z.enum(['proposed', 'implemented']),
        summary: z.string(),
        components: z.array(z.object({ name: z.string(), role: z.string() })).min(1),
      }),
      decisions: z
        .array(z.object({ decision: z.string(), alternative: z.string(), rationale: z.string() }))
        .default([]),
      milestones: z
        .array(
          z.object({
            title: z.string(),
            scope: z.string(),
            acceptance: z.string(),
            status: progress,
          }),
        )
        .min(1),
      tests: z
        .array(
          z.object({
            name: z.string(),
            kind: z.enum(['unit', 'integration', 'failure-injection', 'property', 'load', 'benchmark']),
            /** Only "passing" may be described as a result. */
            status: z.enum(['planned', 'written', 'passing']),
          }),
        )
        .default([]),
      ci: z.object({ summary: z.string(), url: z.url() }).optional(),
      /** Benchmark methodology or planned evidence, without measured results. */
      evidencePlan: z.array(z.string()).default([]),
      benchmarks: z
        .array(
          z.object({
            metric: z.string(),
            value: z.string(),
            workload: z.string(),
            hardware: z.string(),
            measuredAt: z.coerce.date(),
            source: z.url(),
          }),
        )
        .default([]),
      limitations: z.array(z.string()).default([]),
      references: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
      repo: z.url().optional(),
      demo: z.url().optional(),
    })
    .refine((p) => p.status !== 'completed' || p.repo, {
      message: 'A completed project must link to its repository.',
    })
    .refine((p) => p.benchmarks.length === 0 || p.status !== 'planned', {
      message: 'A planned project cannot report measured benchmarks.',
    }),
});

const writing = defineCollection({
  loader: glob({ base: './src/content/writing', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    /** Drafts are never built. Flip to false only after review. */
    draft: z.boolean().default(true),
  }),
});

export const collections = { projects, writing };
