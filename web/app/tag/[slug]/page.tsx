import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTags, getTagWithPosts } from '@/lib/strapi';


export async function generateStaticParams() {
  const tags = await getTags();
  return tags.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await getTagWithPosts(slug);
  return d ? { title: `Articles tagged ${d.tag.name}`, description: `All Naranj Journal articles tagged ${d.tag.name}.` } : {};
}


export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getTagWithPosts(slug);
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
