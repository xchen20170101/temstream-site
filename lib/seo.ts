import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { SITE_URL } from './site-config';

type Locale = (typeof routing.locales)[number];
type OgLocale = 'zh_CN' | 'en_US';

/**
 * Map a site locale (zh/en) to the OpenGraph locale tag (zh_CN / en_US).
 */
export function ogLocale(locale: string): OgLocale {
  return locale === 'zh' ? 'zh_CN' : 'en_US';
}

/**
 * Build the `alternates` block (canonical + hreflang languages + x-default)
 * for a page at `path` (locale-free pathname, e.g. '/wan/download').
 *
 * Returns a value suitable for `metadata.alternates`. Pass an empty string
 * for `path` to refer to the locale root (home page).
 *
 * `availableLocales` — the locales in which this specific page actually
 * exists. Defaults to every site locale. Pages that are zh-only (e.g.
 * `/box`) MUST pass `['zh']`: emitting an `en` alternate for a URL that
 * answers with a redirect or a 404 makes Google crawl a broken hreflang
 * target, which is one of the ways URLs end up in the "网页会自动重定向"
 * bucket.
 */
export function makeAlternates(
  locale: string,
  path: string,
  availableLocales: readonly string[] = routing.locales,
): NonNullable<Metadata['alternates']> {
  const normalised = path === '' ? '' : path;
  const canonical = `${SITE_URL}/${locale}${normalised}`;

  const languages: Record<string, string> = {};
  for (const l of availableLocales) {
    languages[l] = `${SITE_URL}/${l}${normalised}`;
  }
  // x-default points at the site's default-locale version of the same page
  // when that version exists, otherwise at the only version there is.
  // This is how Google/Bing pick the canonical when no Accept-Language
  // signal is available.
  const xDefault = availableLocales.includes(routing.defaultLocale)
    ? routing.defaultLocale
    : availableLocales[0];
  if (xDefault) {
    languages['x-default'] = `${SITE_URL}/${xDefault}${normalised}`;
  }

  return { canonical, languages };
}

/**
 * The full set of `alternates.languages` values for a given page path,
 * shaped as an array (used by the sitemap). Each entry is the locale code
 * (zh/en) + the absolute URL.
 */
export function localeUrlPairs(path: string): { locale: Locale; url: string }[] {
  const normalised = path === '' ? '' : path;
  return routing.locales.map((l) => ({
    locale: l,
    url: `${SITE_URL}/${l}${normalised}`,
  }));
}

/* ─── Breadcrumb label helpers ───────────────────────────────────────────── */

/**
 * Short, stable breadcrumb label for the locale root. Used in the
 * JSON-LD `BreadcrumbList` payload; the same string is reused by
 * every page so visible-vs-schema text never diverges.
 *
 * The visible UI does not currently render a breadcrumb trail; the
 * schema is published ahead of the visual component so Google can
 * start recognising the site hierarchy as soon as possible.
 */
export function homeCrumbLabel(locale: string): string {
  return locale === 'zh' ? '首页' : 'Home';
}

/**
 * Short breadcrumb label for a top-level section. The full `title`
 * field on `wanOverview` / `lanOverview` is sentence-length and reads
 * awkwardly in a breadcrumb (e.g. "广域网串流：出门在外也要玩家里
 * 电脑"); these short labels fit.
 *
 * The `box` section is a zh-only page; passing it for an `en` locale
 * is a programmer error (the corresponding page 404s in `/en`), so
 * we return the zh label regardless and let the caller (if any) bail
 * out before reaching here. Today the breadcrumb JSON-LD is only
 * emitted on `/zh/box`, so this branch is effectively zh-only.
 */
export function sectionCrumbLabel(
  locale: string,
  section: 'wan' | 'lan' | 'box' | 'enterprise',
): string {
  if (section === 'wan') {
    return locale === 'zh' ? '广域网' : 'WAN';
  }
  if (section === 'box') {
    return locale === 'zh' ? '预装盒子' : 'Pre-loaded Box';
  }
  if (section === 'enterprise') {
    return locale === 'zh' ? '企业局域网' : 'Enterprise LAN';
  }
  return locale === 'zh' ? '个人局域网' : 'Personal LAN';
}

/**
 * Short breadcrumb label for a leaf page. Mirrors the visible H1
 * title as closely as a breadcrumb can — the i18n `title` field for
 * `tutorial` is "安全又简单：4 步搞定 Sunshine 串流" which is too
 * long, so we keep a deliberately short label here.
 */
export function pageCrumbLabel(
  locale: string,
  key: 'download' | 'tutorial' | 'faq',
): string {
  const map: Record<'zh' | 'en', Record<'download' | 'tutorial' | 'faq', string>> = {
    zh: { download: '下载', tutorial: '教程', faq: '常见问题' },
    en: { download: 'Download', tutorial: 'Tutorial', faq: 'FAQ' },
  };
  return map[locale === 'zh' ? 'zh' : 'en'][key];
}