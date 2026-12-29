import { getTranslations } from 'next-intl/server';
import { CONTENT_UPDATED } from '@/lib/site-config';

/**
 * "最后更新：2026-12-29" / "Last updated: 2026-12-29" line shown under the
 * page subtitle on tutorial and FAQ pages.
 *
 * The date comes from `CONTENT_UPDATED` in `lib/site-config.ts`, the same
 * constant that feeds `dateModified` in the page's JSON-LD and `lastmod`
 * in sitemap.xml — so the three never drift apart.
 */
export async function ContentUpdated() {
  const t = await getTranslations('common');
  return (
    <p className="mt-3 text-xs text-slate-500">
      {t('lastUpdated', { date: CONTENT_UPDATED })}
    </p>
  );
}
