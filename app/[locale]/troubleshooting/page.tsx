import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { makeAlternates, makeOpenGraph, makeTwitter } from '@/lib/seo';
import { rawList } from '@/lib/i18n';
import {
  GuidePage,
  type GuideContent,
  type GuideFaqItem,
  type GuideRelatedLink,
  type GuideSection,
} from '@/components/GuidePage';

const PATH = '/troubleshooting';
const SECTION = 'troubleshooting';
const NAMESPACE = 'troubleshootPage';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations(NAMESPACE);
  const title = t.has('seoTitle') ? t('seoTitle') : t('title');
  const description = t.has('seoDescription') ? t('seoDescription') : t('subtitle');
  return {
    title,
    description,
    alternates: makeAlternates(locale, PATH),
    openGraph: makeOpenGraph({ title, description, locale, path: PATH, type: 'article' }),
    twitter: makeTwitter({ title, description }),
  };
}

export default async function TroubleshootingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations(NAMESPACE);
  const content: GuideContent = {
    eyebrow: t('eyebrow'),
    title: t('title'),
    subtitle: t('subtitle'),
    leadTitle: t('leadTitle'),
    lead: t('lead'),
    sections: rawList<GuideSection>(t.raw('sections'), `${NAMESPACE}.sections`),
    faqTitle: t('faqTitle'),
    faq: rawList<GuideFaqItem>(t.raw('faq'), `${NAMESPACE}.faq`),
    relatedTitle: t('relatedTitle'),
    related: rawList<GuideRelatedLink>(t.raw('related'), `${NAMESPACE}.related`),
    sourcesTitle: t.has('sourcesTitle') ? t('sourcesTitle') : undefined,
    sources: t.has('sources') ? rawList<import('@/components/GuidePage').GuideSource>(t.raw('sources'), `${NAMESPACE}.sources`) : undefined,
  };

  return (
    <GuidePage
      locale={locale}
      path={PATH}
      section={SECTION}
      content={content}
      description={t.has('seoDescription') ? t('seoDescription') : content.subtitle}
    />
  );
}
