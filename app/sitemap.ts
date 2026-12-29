import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { SITE_PAGES, ZH_ONLY_PAGES, SITE_URL, CONTENT_UPDATED } from '@/lib/site-config';

type SitemapEntry = MetadataRoute.Sitemap[number];

/**
 * sitemap.xml served from `/sitemap.xml`. Enumerates every locale-prefixed
 * page — currently 12 paths × 2 locales = 24 URLs — and attaches per-locale
 * alternates for hreflang cross-linking.
 *
 * `ZH_ONLY_PAGES` is an extension point for default-locale-only paths
 * (currently empty: every page exists in both zh and en); entries in it
 * are emitted once under `/zh` without alternates.
 *
 * `LAST_MODIFIED` is a fixed content date rather than `new Date()`: a
 * build-timestamp lastmod changes on every deploy (even when nothing on
 * the page changed), which teaches crawlers to distrust it. It reads the
 * shared `CONTENT_UPDATED` constant so sitemap `lastmod`, JSON-LD
 * `dateModified` and the visible "last updated" line always agree.
 */
const LAST_MODIFIED = new Date(`${CONTENT_UPDATED}T00:00:00.000Z`);

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: SitemapEntry[] = [];

  // Bilingual paths: every locale gets an entry, with per-locale
  // alternates so hreflang linking is consistent.
  for (const path of SITE_PAGES) {
    for (const locale of routing.locales) {
      const url = `${SITE_URL}/${locale}${path}`;
      entries.push({
        url,
        lastModified: LAST_MODIFIED,
        changeFrequency: path === '' ? 'weekly' : 'monthly',
        priority: path === '' ? 1 : path === '/wan' || path === '/lan' ? 0.9 : 0.7,
        alternates: {
          languages: Object.fromEntries([
            ...routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`] as const),
            ['x-default', `${SITE_URL}/${routing.defaultLocale}${path}`] as const,
          ]),
        },
      });
    }
  }

  // Default-locale-only paths: emitted once without alternates.
  for (const path of ZH_ONLY_PAGES) {
    entries.push({
      url: `${SITE_URL}/${routing.defaultLocale}${path}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  return entries;
}
