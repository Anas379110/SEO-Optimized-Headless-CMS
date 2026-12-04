import Link from 'next/link';
import { getPosts } from '@/lib/strapi';


// Allow a blocking route so the build also works without a reachable CMS (Docker/CI).
export const instant = false;

export default async function Home() {
  // Tolerate an unreachable CMS at build time (Docker/CI): render the shell
  // with no posts; ISR repopulates when the API is up.
  const posts = await getPosts().catch(() => []);
  const [featured, ...rest] = posts;
  return (
    <>
      <section className="hero">
        <p className="kicker">Studio journal</p>
        <h1>Publishing on the modern web, without the mythology.</h1>
        <p className="lede">Architecture, performance, SEO and content operations, built on a real headless CMS.</p>
      </section>
      {featured && (
        <article className="card featured">
          <Link href={`/blog/${featured.slug}`}>
            <p className="kicker">Featured</p>
            <h2>{featured.title}</h2>
            <p>{featured.excerpt}</p>
            <p className="meta">{featured.author?.name} · {featured.readingTimeMin} min read · {new Date(featured.publishedAt).toLocaleDateString('en', { dateStyle: 'long' })}</p>
          </Link>
        </article>
      )}
      <div className="grid">
        {rest.map((p) => (
          <article className="card" key={p.documentId}>
            <Link href={`/blog/${p.slug}`}>
              <h2>{p.title}</h2>
              <p>{p.excerpt}</p>
              <p className="meta">{p.readingTimeMin} min · {p.tags.map((t) => t.name).join(', ')}</p>
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
