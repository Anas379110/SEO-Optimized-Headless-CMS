import type { MetadataRoute } from 'next';
import { getPosts, getTags } from '@/lib/strapi';
import { SITE } from '@/lib/site';


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, tags] = await Promise.all([getPosts().catch(() => []), getTags().catch(() => [])]);
  return [
    { url: SITE.url, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE.url}/about`, changeFrequency: 'monthly', priority: 0.4 },
    ...posts.map((p) => ({ url: `${SITE.url}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...tags.map((t) => ({ url: `${SITE.url}/tag/${t.slug}`, changeFrequency: 'weekly' as const, priority: 0.5 })),
  ];
}
