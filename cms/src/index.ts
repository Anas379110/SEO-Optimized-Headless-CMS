import type { Core } from '@strapi/strapi';

const POSTS = [
  {
    title: 'Why Static-First Publishing Wins for Content Sites',
    slug: 'static-first-publishing',
    excerpt: 'Pre-rendered pages, edge caching and incremental regeneration give content sites instant loads and perfect crawlability without giving up fresh data.',
    readingTimeMin: 6,
    tags: ['Architecture', 'Performance'],
    content: `Publishing platforms used to render every page on every request. That made sense when content changed by the minute, but most articles change never after publication day.\n\nA static-first model flips the default: every page is pre-rendered at build time and served from a cache close to the reader. Incremental Static Regeneration then rebuilds only the pages whose content actually changed, on a schedule or on demand.\n\nThe result is a site that behaves like a pile of HTML files for crawlers and readers, while editors keep a real CMS behind it. Time to first byte drops from hundreds of milliseconds to single digits at the edge, and the origin can stay small because it only serves revalidation, not traffic.\n\nThe trade-off is operational: you need a clear invalidation story. Tag your content, revalidate by path when an editor publishes, and keep the regeneration window short enough that corrections land quickly.`,
  },
  {
    title: 'Structured Data Is the Cheapest SEO Win You Are Not Using',
    slug: 'structured-data-cheapest-seo-win',
    excerpt: 'JSON-LD for Article and BreadcrumbList costs an afternoon to add and gives search engines exactly what they need to show rich results.',
    readingTimeMin: 5,
    tags: ['SEO'],
    content: `Search engines read your pages the way a screen reader does: structurally. JSON-LD structured data removes the guesswork by declaring what each page is in a vocabulary they already trust.\n\nFor a blog, two types do almost all the work. Article markup carries the headline, description, author, dates and cover image. BreadcrumbList markup tells the crawler where the page lives in the site hierarchy, which replaces raw URLs with readable breadcrumbs in results.\n\nThe rules are simple: the data must match the visible page, dates must be real ISO timestamps, and every URL must be absolute. Validate with the Rich Results test, then leave it alone. It is one of the few SEO tasks that is genuinely done once it is done.`,
  },
  {
    title: 'Designing a Content Model Before You Write a Line of Code',
    slug: 'content-model-before-code',
    excerpt: 'Posts, tags and authors sound obvious until the first redesign. A short modeling pass up front saves migrations later.',
    readingTimeMin: 7,
    tags: ['Architecture', 'CMS'],
    content: `Every CMS project starts with the same three collections: posts, tags, authors. The differences that matter show up in the fields you almost forgot.\n\nSlugs need to be stable and unique, so derive them from the title but store them explicitly. Excerpts should be editorial text, not truncated body copy, because they feed both the listing page and the social card. Reading time is cheap to compute but editors like to override it, so make it a field with a sensible default.\n\nRelations deserve the same care. Posts to tags is many-to-many; posts to authors is many-to-one in most editorial workflows. Model what the newsroom actually does, not what the diagram tool makes pretty.\n\nWrite the model down, in the repo, before the first migration. Future you will treat it as the contract it is.`,
  },
  {
    title: 'Image Pipelines: WebP, Srcset and the End of the 4 MB Hero',
    slug: 'image-pipelines-webp-srcset',
    excerpt: 'Serving one giant JPEG to every device is a choice, not a default. A small pipeline gives every reader the smallest image their screen can use.',
    readingTimeMin: 5,
    tags: ['Performance', 'Media'],
    content: `The average hero image is larger than the entire rest of the page it sits on. That is wasted bandwidth on mobile and a slower Largest Contentful Paint everywhere.\n\nA sane pipeline has three parts. First, modern formats: WebP covers every current browser at roughly half the bytes of JPEG. Second, responsive sizes: a srcset with three or four widths lets the phone download the 640 px version while the desktop gets 1600 px. Third, lazy loading for anything below the fold.\n\nWhether the conversion runs in a media library, a CDN or a build step matters less than that it runs automatically. Editors should upload a photo and never think about formats again.`,
  },
  {
    title: 'RSS Is Not Dead, It Is Just Quiet',
    slug: 'rss-is-not-dead',
    excerpt: 'Feed readers never went away, and generating a valid RSS feed from a CMS takes less code than your footer component.',
    readingTimeMin: 4,
    tags: ['SEO', 'CMS'],
    content: `RSS stopped being fashionable, but it never stopped working. Feed readers, monitoring tools and half the automation platforms on the internet still poll feeds as their primary source.\n\nFor a publisher the cost is close to zero: one route that lists recent posts as XML with titles, links, dates and summaries. For readers it is the only subscription channel with no algorithm deciding what they see.\n\nKeep the feed honest. Absolute URLs, real publication dates, the same excerpt the page shows. A feed that matches the site is a small contract of trust with the people who asked to hear from you.`,
  },
  {
    title: 'Measuring What Matters: A Practical Lighthouse Routine',
    slug: 'practical-lighthouse-routine',
    excerpt: 'One score from one run tells you nothing. A short, repeatable routine turns Lighthouse from a vanity metric into a regression alarm.',
    readingTimeMin: 6,
    tags: ['Performance', 'SEO'],
    content: `Lighthouse scores move between runs. Network variance, CPU throttling and extensions all nudge the number, which is why screenshotting a single 100 means very little.\n\nA useful routine: run against a production build, not the dev server. Fix the device preset and keep it. Run three times and take the median. Record the number in the repo so regressions are visible in pull requests.\n\nSEO and best-practice scores should be treated as gates, not goals: they check concrete, testable rules. Performance is the one to watch over time, and the one where real-user field data beats any lab score once you have traffic.`,
  },
];

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    // Public read access for the blog API.
    const publicRole = await strapi.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
    if (publicRole) {
      const actions = [
        'api::post.post.find', 'api::post.post.findOne',
        'api::tag.tag.find', 'api::tag.tag.findOne',
        'api::author.author.find', 'api::author.author.findOne',
      ];
      for (const action of actions) {
        const existing = await strapi.query('plugin::users-permissions.permission').findOne({ where: { role: publicRole.id, action } });
        if (existing) {
          if (!existing.enabled) {
            await strapi.query('plugin::users-permissions.permission').update({ where: { id: existing.id }, data: { enabled: true } });
          }
        } else {
          await strapi.query('plugin::users-permissions.permission').create({ data: { role: publicRole.id, action, enabled: true } });
        }
      }
    }

    const count = await strapi.documents('api::post.post').count({});
    if (count > 0) return;

    const author = await strapi.documents('api::author.author').create({
      data: {
        name: 'Layal Haddad',
        bio: 'Editor of the Naranj Journal, a fictional studio publication about publishing on the modern web.',
      },
    });

    const tagIds: Record<string, string> = {};
    for (const name of ['Architecture', 'Performance', 'SEO', 'CMS', 'Media']) {
      const tag = await strapi.documents('api::tag.tag').create({
        data: { name, slug: name.toLowerCase() },
      });
      tagIds[name] = tag.documentId;
    }

    let day = 0;
    for (const p of POSTS) {
      day += 6;
      const publishedAt = new Date(Date.now() - day * 86400000).toISOString();
      await strapi.documents('api::post.post').create({
        data: {
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt,
          content: p.content,
          readingTimeMin: p.readingTimeMin,
          publishedAt,
          author: author.documentId,
          tags: p.tags.map((t) => tagIds[t]),
        },
        status: 'published',
      });
    }
    strapi.log.info(`Seeded ${POSTS.length} fictional posts`);
  },
};
