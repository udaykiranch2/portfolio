/**
 * Base-aware URL helpers. The site is served from /portfolio/ on GitHub
 * Pages, so every internal link and asset must go through these.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Internal page link with a trailing slash, e.g. url('projects/flowforge') → /portfolio/projects/flowforge/ */
export function url(path = ''): string {
  const clean = path.replace(/^\/+/, '');
  if (clean === '') return BASE;
  if (clean.startsWith('#')) return `${BASE}${clean}`;
  const [pathname = '', hash] = clean.split('#');
  const isFile = /\.[a-z0-9]+$/i.test(pathname);
  const withSlash = isFile || pathname.endsWith('/') ? pathname : `${pathname}/`;
  return hash ? `${BASE}${withSlash}#${hash}` : `${BASE}${withSlash}`;
}

/** Static asset in /public, e.g. asset('og.png') → /portfolio/og.png */
export function asset(path: string): string {
  return `${BASE}${path.replace(/^\/+/, '')}`;
}

/** Absolute URL for canonical / Open Graph tags. */
export function absolute(path: string, site: URL | undefined): string {
  return new URL(path, site ?? 'https://udaykiranch2.github.io').toString();
}

/** Resolve the resume link (absolute URL or a file in /public). */
export function resolveResume(value: string | null): string | null {
  if (!value) return null;
  return /^https?:\/\//.test(value) ? value : asset(value);
}
