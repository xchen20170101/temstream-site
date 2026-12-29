import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { makeAlternates, makeOpenGraph, makeTwitter, buildBreadcrumbItems } from '@/lib/seo';
import { Breadcrumb } from '@/components/Breadcrumb';
import { ContentUpdated } from '@/components/ContentUpdated';
import { SectionContext } from '@/components/SectionContext';
import { BilibiliEmbed } from '@/components/BilibiliEmbed';
import { TUTORIAL_VIDEO } from '@/lib/videos';
import { JsonLd } from '@/lib/jsonld';
import { buildHowToSchema, buildBreadcrumbListSchema, type Locale } from '@/lib/jsonld-schemas';
import { rawList } from '@/lib/i18n';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('tutorial');
  const title = t.has('seoTitle') ? t('seoTitle') : t('title');
  const description = t.has('seoDescription') ? t('seoDescription') : t('subtitle');
  return {
    title,
    description,
    alternates: makeAlternates(locale, '/tutorial'),
    openGraph: makeOpenGraph({ title, description, locale, path: '/tutorial' }),
    twitter: makeTwitter({ title, description }),
  };
}

export default async function TutorialPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('tutorial');
  const steps = rawList<{ title: string; desc: string }>(t.raw('steps'), 'tutorial.steps');

  return (
    <>
      {/* HowTo JSON-LD. Maps the four steps of the WAN tutorial to
          a `HowToStep` array so the page is eligible for the
          step-by-step rich result. `totalTime` is omitted because we
          do not have a verified estimate. */}
      <JsonLd
        data={buildHowToSchema(
          steps.map((s) => ({ name: s.title, text: s.desc })),
          locale as Locale,
          '/tutorial',
          t('title'),
          t('subtitle'),
        )}
        id="tutorial-schema"
      />
      {/* BreadcrumbList JSON-LD. WAN tutorial: "Home / WAN /
          Tutorial". */}
      <JsonLd
        data={buildBreadcrumbListSchema(
          buildBreadcrumbItems(locale, 'wan', 'tutorial'),
          locale as Locale,
        )}
        id="tutorial-breadcrumb"
      />
      <section className="container-x pt-12 pb-10 sm:pt-16">
        <Breadcrumb locale={locale} items={buildBreadcrumbItems(locale, 'wan', 'tutorial')} />
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t('title')}</h1>
          <p className="mt-3 text-slate-300">{t('subtitle')}</p>
          <ContentUpdated />
        </div>
        <SectionContext locale={locale} section="wan" />
      </section>

      {/* Video walkthrough. Chinese only: the video is narrated in
          Mandarin, so the English page omits it rather than presenting
          a tutorial the visitor cannot follow. */}
      {locale === 'zh' && (
        <section className="container-x pb-12">
          <BilibiliEmbed
            video={TUTORIAL_VIDEO}
            playLabel={t('videoPlay')}
            openLabel={t('videoOpenOnBilibili')}
          />
        </section>
      )}

      <section className="container-x pb-20">
        <ol className="grid gap-4 md:grid-cols-2">
          {steps.map((s, i) => (
            <li key={i} className="glass-card relative">
              <span className="absolute -top-4 left-6 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-neon-violet to-neon-cyan text-sm font-bold text-white shadow-neon">
                {i + 1}
              </span>
              <h2 className="mt-3 text-base font-semibold text-white">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
