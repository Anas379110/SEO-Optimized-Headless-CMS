import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'About', description: `About ${SITE.name}.` };

export default function About() {
  return (
    <article className="post">
      <h1>About {SITE.name}</h1>
      <p>{SITE.name} is a fictional studio publication created to demonstrate a headless CMS architecture: Strapi as the editorial backend, Next.js as the static-first frontend, and an editorial workflow that treats SEO as engineering, not marketing.</p>
      <p>Every article here is demo content written for the portfolio build. The stack is real: a typed REST API, incremental static regeneration, structured data, sitemap and RSS, all verified against a production build.</p>
      <p>Editor: {SITE.author} (fictional).</p>
    </article>
  );
}
