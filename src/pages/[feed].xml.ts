import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedPosts } from '@/lib/content';
import { profile } from '@/data/profile';

/**
 * rss.xml is generated only when at least one post is published, so the
 * site never advertises an empty feed.
 */
export async function getStaticPaths() {
  const posts = await getPublishedPosts();
  return posts.length > 0 ? [{ params: { feed: 'rss' } }] : [];
}

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return rss({
    title: `${profile.name} — Writing`,
    description: 'Technical notes on backend and distributed systems.',
    site: new URL(base, context.site).toString(),
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      link: `${base}writing/${post.id}/`,
    })),
  });
}
