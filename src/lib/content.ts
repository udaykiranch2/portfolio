import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Post = CollectionEntry<'writing'>;

export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  return all.sort((a, b) => a.data.order - b.data.order);
}

// Avoid Astro's "collection is empty" warning while no notes exist.
const writingFiles = import.meta.glob('/src/content/writing/**/[!_]*.{md,mdx}');

export async function getPublishedPosts(): Promise<Post[]> {
  if (Object.keys(writingFiles).length === 0) return [];
  const all = await getCollection('writing', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
}

export const statusLabel: Record<Project['data']['status'], string> = {
  planned: 'Planned',
  'in-progress': 'In progress',
  completed: 'Completed',
};

export const progressLabel = {
  'not-started': 'Not started',
  'in-progress': 'In progress',
  done: 'Done',
} as const;

export function formatDate(date: Date, style: 'long' | 'short' = 'long'): string {
  return date.toLocaleDateString('en-GB', {
    day: style === 'long' ? 'numeric' : undefined,
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Words / 220 wpm, rounded up. */
export function readingTime(body: string | undefined): number {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}
