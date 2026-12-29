import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SectionContext } from '@/components/SectionContext';
import { FaqAnswer } from '@/components/FaqAnswer';
import { makeAlternates, makeOpenGraph, makeTwitter, buildBreadcrumbItems } from '@/lib/seo';
import { Breadcrumb } from '@/components/Breadcrumb';
import { ContentUpdated } from '@/components/ContentUpdated';
import { JsonLd } from '@/lib/jsonld';
import {
  buildFaqPageSchema,
  buildBreadcrumbListSchema,
  type Locale,
} from '@/lib/jsonld-schemas';
import { rawList } from '@/lib/i18n';

/**
 * 预装盒子 FAQ 页（双语）。文案位于 `boxFaq` 命名空间（zh.json / en.json）。
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('boxFaq');
  const title = t.has('seoTitle') ? t('seoTitle') : t('title');
  const description = t.has('seoDescription') ? t('seoDescription') : t('subtitle');
  return {
    title,
    description,
    alternates: makeAlternates(locale, '/box-faq'),
    openGraph: makeOpenGraph({ title, description, locale, path: '/box-faq' }),
    twitter: makeTwitter({ title, description }),
  };
}

export default async function BoxFaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;

  setRequestLocale(rawLocale);
  const t = await getTranslations('boxFaq');
  const items = rawList<{ q: string; a: string }>(t.raw('items'), 'boxFaq.items');

  return (
    <>
      {/* FAQPage JSON-LD：让搜索引擎在搜索结果中直接展示问答。 */}
      <JsonLd
        data={buildFaqPageSchema(items, rawLocale as Locale, '/box-faq', t('title'), t('subtitle'))}
        id="box-faq-schema"
      />
      {/* BreadcrumbList JSON-LD. */}
      <JsonLd
        data={buildBreadcrumbListSchema(
          buildBreadcrumbItems(rawLocale, 'box', 'faq'),
          rawLocale as Locale,
        )}
        id="box-faq-breadcrumb"
      />
      <section className="container-x pt-12 pb-10 sm:pt-16">
        <Breadcrumb locale={rawLocale} items={buildBreadcrumbItems(rawLocale, 'box', 'faq')} />
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t('title')}</h1>
          <p className="mt-3 text-slate-300">{t('subtitle')}</p>
          <ContentUpdated />
        </div>
        <SectionContext locale={rawLocale} section="box" />
      </section>

      <section className="container-x pb-24">
        <div className="mx-auto max-w-3xl space-y-3">
          {items.map((item, i) => (
            <details
              key={i}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition open:border-neon-amber/40 open:bg-white/[0.05]"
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
              <FaqAnswer text={item.a} />
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
