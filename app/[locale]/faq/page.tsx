import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { makeAlternates, makeOpenGraph, makeTwitter, homeCrumbLabel, sectionCrumbLabel, pageCrumbLabel } from '@/lib/seo';
import { SectionContext } from '@/components/SectionContext';
import { JsonLd } from '@/lib/jsonld';
import { buildFaqPageSchema, buildBreadcrumbListSchema, type Locale } from '@/lib/jsonld-schemas';
import { rawList, rawObject } from '@/lib/i18n';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faq');
  const title = t.has('seoTitle') ? t('seoTitle') : t('title');
  const description = t.has('seoDescription') ? t('seoDescription') : t('subtitle');
  return {
    title,
    description,
    alternates: makeAlternates(locale, '/faq'),
    openGraph: makeOpenGraph({ title, description, locale, path: '/faq' }),
    twitter: makeTwitter({ title, description }),
  };
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faq');
  const items = rawList<{ q: string; a: string }>(t.raw('items'), 'faq.items');
  const quickRef = rawObject<{
    title: string;
    phenomenon: string;
    action: string;
    rows: { phenomenon: string; action: string }[];
  }>(t.raw('quickRef'), 'faq.quickRef');

  return (
    <>
      {/* FAQPage JSON-LD: turns the Q&A list into a Google "People also
          ask" rich result. The `mainEntity` items mirror the visible
          `<details>` blocks one-to-one so the visible text and the
          schema never disagree (a mismatch is a soft quality signal). */}
      <JsonLd
        data={buildFaqPageSchema(items, locale as Locale, '/faq', t('title'), t('subtitle'))}
        id="faq-schema"
      />
      {/* BreadcrumbList JSON-LD. WAN FAQ: "Home / WAN / FAQ". */}
      <JsonLd
        data={buildBreadcrumbListSchema(
          [
            { path: '', name: homeCrumbLabel(locale) },
            { path: '/wan', name: sectionCrumbLabel(locale, 'wan') },
            { path: '/faq', name: pageCrumbLabel(locale, 'faq') },
          ],
          locale as Locale,
        )}
        id="faq-breadcrumb"
      />
      <section className="container-x pt-12 pb-10 sm:pt-16">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t('title')}</h1>
          <p className="mt-3 text-slate-300">{t('subtitle')}</p>
        </div>
        <SectionContext locale={locale} section="wan" />
      </section>

      <section className="container-x pb-16">
        <div className="mx-auto max-w-3xl space-y-3">
          {items.map((item, i) => (
            <details
              key={i}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition open:border-white/20 open:bg-white/[0.05]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium text-white">
                <span>{item.q}</span>
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-45"
                  fill="none"
                >
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </summary>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="container-x pb-24">
        <div className="mx-auto max-w-4xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {quickRef.title}
            </h2>
          </div>
          <div className="glass-card mt-8 overflow-hidden p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.04] text-slate-200">
                <tr>
                  <th className="w-2/5 px-4 py-3 font-medium">{quickRef.phenomenon}</th>
                  <th className="px-4 py-3 font-medium">{quickRef.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {quickRef.rows.map((r, i) => (
                  <tr key={i} className="align-top transition hover:bg-white/[0.03]">
                    <td className="px-4 py-3 text-white">{r.phenomenon}</td>
                    <td className="px-4 py-3">{r.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
