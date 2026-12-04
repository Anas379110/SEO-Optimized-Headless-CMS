const API = process.env.STRAPI_API_URL ?? 'http://127.0.0.1:1337';

export interface Tag { id: number; name: string; slug: string; }
export interface Author { id: number; name: string; bio: string | null; }
export interface Post {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  readingTimeMin: number;
  publishedAt: string;
  updatedAt: string;
  author: Author | null;
  tags: Tag[];
}

async function api<T>(path: string, revalidate = 3600): Promise<T> {
  const res = await fetch(`${API}/api${path}`, { next: { revalidate } });
  if (!res.ok) throw new Error(`strapi ${path} -> ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getPosts(): Promise<Post[]> {
  const d = await api<{ data: Post[] }>('/posts?populate=author&populate=tags&sort=publishedAt:desc&pagination[pageSize]=50');
  return d.data;
}

export async function getPost(slug: string): Promise<Post | null> {
  const d = await api<{ data: Post[] }>(`/posts?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=author&populate=tags`);
  return d.data[0] ?? null;
}

export async function getTags(): Promise<Tag[]> {
  const d = await api<{ data: Tag[] }>('/tags?pagination[pageSize]=50');
  return d.data;
}

export async function getTagWithPosts(slug: string): Promise<{ tag: Tag; posts: Post[] } | null> {
  const tags = await api<{ data: Tag[] }>(`/tags?filters[slug][$eq]=${encodeURIComponent(slug)}`);
  const tag = tags.data[0];
  if (!tag) return null;
  const posts = await api<{ data: Post[] }>(`/posts?filters[tags][slug][$eq]=${encodeURIComponent(slug)}&populate=author&populate=tags&sort=publishedAt:desc`);
  return { tag, posts: posts.data };
}

export function paragraphs(content: string): string[] {
  return content.split(/\n+/).map((p) => p.trim()).filter(Boolean);
}
