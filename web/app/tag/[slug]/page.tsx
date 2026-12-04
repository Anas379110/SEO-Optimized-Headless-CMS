import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTags, getTagWithPosts } from '@/lib/strapi';


// Allow a blocking route so the build also works without a reachable CMS (Docker/CI).
export const instant = false;

export async function generateStaticParams() {
  // Build must not depend on a reachable CMS (Docker/CI): fall back to
  // on-demand rendering when the API is not there yet.
  try {
    const tags = await getTags();
    if (tags.length > 0) return tags.map((t) => ({ slug: t.slug }));
  } catch {
    // CMS unreachable at build time (Docker/CI): fall through to placeholder.
  }
  // Cache Components requires at least one param; this placeholder renders
  // notFound() at build and real tags are generated on demand at runtime.
  return [{ slug: '__build-placeholder__' }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  let d: Awaited<ReturnType<typeof getTagWithPosts>> = null;
  try { d = await getTagWithPosts(slug); } catch { return {}; }
  return d ? { title: `Articles tagged ${d.tag.name}`, description: `All Naranj Journal articles tagged ${d.tag.name}.` } : {};
}


export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let d: Awaited<ReturnType<typeof getTagWithPosts>> = null;
  try { d = await getTagWithPosts(slug); } catch { notFound(); }
  if (!d) notFound();
  return (
    <>
      <h1 className="page-title">Tagged “{d.tag.name}”</h1>
      <div className="grid">
        {d.posts.map((p) => (
          <article className="card" key={p.documentId}>
            <Link href={`/blog/${p.slug}`}>
              <h2>{p.title}</h2>
              <p>{p.excerpt}</p>
              <p className="meta">{p.readingTimeMin} min · {new Date(p.publishedAt).toLocaleDateString('en', { dateStyle: 'long' })}</p>
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
