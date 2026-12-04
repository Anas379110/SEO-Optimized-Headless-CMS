import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — publishing on the modern web`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  alternates: { types: { 'application/rss+xml': '/rss.xml' } },
  openGraph: { siteName: SITE.name, type: 'website', title: SITE.name, description: SITE.description, url: SITE.url },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="wrap header-inner">
            <Link href="/" className="brand">{SITE.name}</Link>
            <nav aria-label="Main">
              <Link href="/">Articles</Link>
              <Link href="/tag/seo">SEO</Link>
              <Link href="/tag/performance">Performance</Link>
              <Link href="/about">About</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <p>{SITE.name} — a fictional studio publication. Fictional content for a headless CMS portfolio build.</p>
            <p><a href="/rss.xml">RSS feed</a> · <a href="/sitemap.xml">Sitemap</a></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
