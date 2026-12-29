import { defineRouting } from 'next-intl/routing';
import { DEFAULT_LOCALE, SITE_LOCALES } from '@/lib/site-config';

// Locale list comes from lib/site-config.ts so next-intl routing, the
// middleware, sitemap and JSON-LD schemas all share one definition.
export const routing = defineRouting({
  locales: [...SITE_LOCALES],
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'always',
});
