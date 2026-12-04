import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost, getPosts, paragraphs } from '@/lib/strapi';
import { SITE } from '@/lib/site';


export async function generateStaticParams() {
  // Build must not depend on a reachable CMS (Docker/CI): fall back to
  // on-demand rendering when the API is not there yet.
  try {
    const posts = await getPosts();
    return posts.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const url = `${SITE.url}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title: post.title, description: post.excerpt, publishedTime: post.publishedAt, modifiedTime: post.updatedAt, authors: post.author ? [post.author.name] : [] },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const url = `${SITE.url}/blog/${post.slug}`;
  const articleLd = {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: post.title, description: post.excerpt,
    author: { '@type': 'Person', name: post.author?.name ?? SITE.author },
    datePublished: post.publishedAt, dateModified: post.updatedAt,
    mainEntityOfPage: url, publisher: { '@type': 'Organization', name: SITE.name },
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Articles', item: SITE.url },
      { '@type': 'ListItem', position: 2, name: post.title, item: url },
    ],
  };
  return (
    <article className="post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Articles</Link> / <span>{post.title}</span></nav>
      <h1>{post.title}</h1>
      <p className="meta">{post.author?.name} · {new Date(post.publishedAt).toLocaleDateString('en', { dateStyle: 'long' })} · {post.readingTimeMin} min read</p>
      <div className="tags">{post.tags.map((t) => <Link key={t.id} href={`/tag/${t.slug}`} className="tag">{t.name}</Link>)}</div>
      {paragraphs(post.content).map((p, i) => <p key={i}>{p}</p>)}
    </article>
  );
}
