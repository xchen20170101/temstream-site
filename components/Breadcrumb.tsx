import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export interface BreadcrumbProps {
  locale: string;
  /** Trail items; use `buildBreadcrumbItems()` from `lib/seo.ts`. */
  items: { path: string; name: string }[];
}

/**
 * Visible breadcrumb trail rendered as an accessible `<nav>` wrapping an
 * ordered list. Server component: zero client JS.
 *
 * The trail should always come from `buildBreadcrumbItems()` in
 * `lib/seo.ts` — the exact same array is passed to
 * `buildBreadcrumbListSchema()`, so the visible trail and the JSON-LD
 * `BreadcrumbList` never disagree on names or URLs.
 */
export async function Breadcrumb({ locale, items }: BreadcrumbProps) {
  const t = await getTranslations('nav');
  if (items.length === 0) return null;

  return (
    <nav aria-label={t('breadcrumb')} className="mb-5 flex justify-center">
      <ol className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-xs text-slate-400">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={item.path || 'home'} className="flex items-center gap-1.5">
              {i > 0 && (
                <span aria-hidden="true" className="text-slate-600">
                  /
                </span>
              )}
              {isLast ? (
                <span aria-current="page" className="text-slate-300">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={`/${locale}${item.path}`}
                  className="transition hover:text-white"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
