# Headless CMS & SEO-Optimized Blog Platform

Strapi 5 headless CMS with a Next.js 16 (App Router) static-first frontend. Built as the "Naranj Journal", a fictional studio publication with fictional content.

## Architecture

- `cms/` — Strapi 5 (TypeScript). Content types `Post`, `Tag`, `Author` defined in code; a bootstrap seeds 6 fictional posts, 5 tags and one author, and enables public read access. SQLite locally by default; PostgreSQL via `docker-compose.yml` (`DATABASE_CLIENT=postgres`).
- `web/` — Next.js 16 + TypeScript + custom CSS. All pages prerendered at build time from the CMS API (SSG) with fetch-level revalidation every hour (ISR), so the site serves static HTML and refreshes content in the background.

## Verified results (measured Dec 4, 2026, production build, local)

- Lighthouse (chrome-headless-shell, median of 3 runs, home page): **SEO 100**, Performance 99, Accessibility 100, Best Practices 100.
- Lighthouse (article page): **100 / 100 / 100 / 100**.
- 21 routes prerendered: home, 6 articles, 5 tag pages, about, `sitemap.xml` (13 URLs), `rss.xml` (6 items), `robots.txt`.
- JSON-LD `Article` + `BreadcrumbList` on every article, canonical URLs, Open Graph article metadata (published/modified times, author).

## SEO surface

- Dynamic routing `/blog/[slug]` and `/tag/[slug]` with `generateStaticParams` + `generateMetadata`
- `app/sitemap.ts`, `app/rss.xml/route.ts`, `app/robots.ts`
- Structured data injected per article (`<script type="application/ld+json">`)
- RSS autodiscovery via `alternates.types` in the root layout

## Media / Cloudinary

The `cover` and `avatar` fields are in the content model. Uploads default to Strapi's local provider; `@strapi/provider-upload-cloudinary` can be enabled with `CLOUDINARY_NAME/KEY/SECRET` env vars when an account exists. Not claimed as verified: no Cloudinary account was used in this build.

## Run locally

```bash
# CMS (seeds itself on first boot)
cd cms && npm install && npm run develop     # http://localhost:1337

# Frontend (build needs the CMS running for prerendering)
cd web && npm install && STRAPI_API_URL=http://127.0.0.1:1337 npm run build && npm start
```

`docker-compose up` runs Strapi against PostgreSQL 16 in the production shape.

## Screenshots

`screenshots/` — home, article, tag and about pages, desktop (1366) and mobile (390).

## CI

GitHub Actions: web typecheck (the web production build requires a running CMS, noted in the workflow), CMS full build.

## Language

English-only by design: the Naranj Journal is an English-language editorial publication, so there is no Arabic locale in this build. The visual QA gate covers desktop (1366px) and mobile (390px) screenshots of every page type.
