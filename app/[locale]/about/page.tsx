import Link from 'next/link';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Breadcrumb } from '@/components/Breadcrumb';
import { ContentUpdated } from '@/components/ContentUpdated';
import { FaqAnswer } from '@/components/FaqAnswer';
import { JsonLd } from '@/lib/jsonld';
import { rawList, rawObject } from '@/lib/i18n';
import {
  buildAboutPageSchema,
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  type FaqItem,
  type Locale,
} from '@/lib/jsonld-schemas';
import {
  buildBreadcrumbItems,
  makeAlternates,
  makeOpenGraph,
  makeTwitter,
} from '@/lib/seo';
import {
  CONTENT_UPDATED,
  ENTERPRISE_CONTACT_URL,
  SITE_SAME_AS,
} from '@/lib/site-config';

/**
 * 关于页（双语）——站点的 E-E-A-T 信任页。
 *
 * 结构与长尾指南页同源（面包屑 → Hero → 「先给结论」直答框 → 分节 → CTA），
 * 但回答的是「谁在维护、凭什么可信、边界在哪、怎么联系」：
 *   1. Hero 先定调（非官方 / 双语 / 下载免费）
 *   2. 直答框：一段话讲清站点是什么、是否官方、是否收费
 *   3. 做什么 / 不做什么：把免责声明变成可读的边界说明
 *   4. 内容怎么维护：四条可逐条核对的维护原则
 *   5. 站点地图：给访客入口，也给爬虫内链；每条产品线用自己的识别色
 *   6. 站点信息：名称、性质、维护者、语言、发布仓库、反馈渠道、许可
 *   7. 常见疑问：3 条全站独有的问答，与 FAQPage JSON-LD 一一对应
 *   8. 联系 CTA：企业咨询（官网）+ 内容纠错（按语言分流：中文 Gitee / 英文 GitHub）
 *
 * 视觉上按「站点级页面」处理：白色标题 + violet→cyan 渐变，不新增第五种
 * 板块色。文案在 `aboutPage` 命名空间（zh.json / en.json），结构化数据为
 * AboutPage + BreadcrumbList + FAQPage。
 */

const PATH = '/about';
const SECTION = 'about';
const NAMESPACE = 'aboutPage';

// 仓库与 Issue 地址从 SITE_SAME_AS（全站唯一数据源，GitHub 主仓 + Gitee 镜像）
// 推导，保证联系区与 Organization.sameAs 不会各写一份、日后漂移。
const GITHUB_REPO = SITE_SAME_AS[0];
const GITEE_REPO = SITE_SAME_AS[1];
const GITHUB_ISSUES = `${GITHUB_REPO}/issues`;
const GITEE_ISSUES = `${GITEE_REPO}/issues`;

const LINK_CLASS =
  'text-white underline decoration-white/30 underline-offset-4 transition hover:decoration-white';

const MAP_TONE_DOT: Record<string, string> = {
  wan: 'bg-neon-violet',
  lan: 'bg-neon-cyan',
  guides: 'bg-gradient-to-r from-neon-violet to-neon-cyan',
};

interface MapLink {
  href: string;
  label: string;
}

interface MapGroup {
  tone: string;
  title: string;
  desc: string;
  links: MapLink[];
}

interface PrincipleItem {
  title: string;
  desc: string;
}

interface FactsLabels {
  name: string;
  type: string;
  maintainer: string;
  languages: string;
  releases: string;
  feedback: string;
  updated: string;
  license: string;
}

interface FactsValues {
  type: string;
  maintainer: string;
  languages: string;
  githubRepo: string;
  giteeRepo: string;
  license: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations(NAMESPACE);
  const title = t('seoTitle');
  const description = t('seoDescription');
  return {
    title,
    description,
    alternates: makeAlternates(locale, PATH),
    openGraph: makeOpenGraph({ title, description, locale, path: PATH }),
    twitter: makeTwitter({ title, description }),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations(NAMESPACE);

  const title = t('title');
  const description = t('seoDescription');
  // Issue 入口按语言分流：中文页去 Gitee（国内直连），英文页去 GitHub。
  const ISSUE_URL = locale === 'zh' ? GITEE_ISSUES : GITHUB_ISSUES;
  const ISSUE_LABEL = locale === 'zh' ? 'Gitee Issues' : 'GitHub Issues';
  const crumbs = buildBreadcrumbItems(locale, SECTION);
  const schemaLocale = locale as Locale;

  const chips = rawList<string>(t.raw('chips'), `${NAMESPACE}.chips`);

  const boundaries = rawObject<{
    title: string;
    subtitle: string;
    doTitle: string;
    doItems: string[];
    dontTitle: string;
    dontItems: string[];
  }>(t.raw('boundaries'), `${NAMESPACE}.boundaries`);
  const doItems = rawList<string>(boundaries.doItems, `${NAMESPACE}.boundaries.doItems`);
  const dontItems = rawList<string>(
    boundaries.dontItems,
    `${NAMESPACE}.boundaries.dontItems`,
  );

  const principles = rawObject<{
    title: string;
    subtitle: string;
    items: PrincipleItem[];
  }>(t.raw('principles'), `${NAMESPACE}.principles`);
  const principleItems = rawList<PrincipleItem>(
    principles.items,
    `${NAMESPACE}.principles.items`,
  );

  const mapData = rawObject<{ title: string; subtitle: string; groups: MapGroup[] }>(
    t.raw('map'),
    `${NAMESPACE}.map`,
  );
  const mapGroups = rawList<MapGroup>(
    mapData.groups,
    `${NAMESPACE}.map.groups`,
  ).map((group) => ({
    ...group,
    links: rawList<MapLink>(group.links, `${NAMESPACE}.map.groups.links`).map((link) => {
      // Only locale-relative paths are allowed here; the locale prefix is
      // added at render time. Reject protocol-relative (`//host`) too.
      if (typeof link.href !== 'string' || !link.href.startsWith('/') || link.href.startsWith('//')) {
        throw new Error(
          `i18n key "${NAMESPACE}.map.groups.links" has invalid href: ${String(link.href)}`,
        );
      }
      return link;
    }),
  }));

  const facts = rawObject<{
    title: string;
    subtitle: string;
    labels: FactsLabels;
    values: FactsValues;
  }>(t.raw('facts'), `${NAMESPACE}.facts`);

  const faq = rawObject<{ title: string; subtitle: string; items: FaqItem[] }>(
    t.raw('faq'),
    `${NAMESPACE}.faq`,
  );
  const faqItems = rawList<FaqItem>(faq.items, `${NAMESPACE}.faq.items`);

  const cta = rawObject<{
    title: string;
    desc: string;
    primary: string;
    ghost: string;
    hint: string;
    hintLink: string;
  }>(t.raw('cta'), `${NAMESPACE}.cta`);

  // Four maintenance principles: one inline icon per card, in i18n order.
  const principleIcons = [
    (
      <svg key="principle-1" viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
        <path
          d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
    (
      <svg key="principle-2" viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
        <rect x="3" y="5" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="m9 15 2 2 4-4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    (
      <svg key="principle-3" viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
        <path
          d="M4 20V10M10 20V4M16 20v-7M22 20H2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
    (
      <svg key="principle-4" viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
        <path
          d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M8 11h8M8 15h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  ];

  const factRows: { label: string; value: ReactNode }[] = [
    { label: facts.labels.name, value: 'temstream' },
    { label: facts.labels.type, value: facts.values.type },
    { label: facts.labels.maintainer, value: facts.values.maintainer },
    { label: facts.labels.languages, value: facts.values.languages },
    {
      label: facts.labels.releases,
      value: (
        <>
          <a href={GITHUB_REPO} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
            {facts.values.githubRepo}
          </a>
          <span aria-hidden className="mx-1.5 text-slate-600">·</span>
          <a href={GITEE_REPO} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
            {facts.values.giteeRepo}
          </a>
        </>
      ),
    },
    {
      label: facts.labels.feedback,
      value: (
        <a href={ISSUE_URL} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {ISSUE_LABEL}
        </a>
      ),
    },
    {
      label: facts.labels.updated,
      value: <span className="font-mono text-[13px]">{CONTENT_UPDATED}</span>,
    },
    { label: facts.labels.license, value: facts.values.license },
  ];

  return (
    <>
      <JsonLd
        data={buildAboutPageSchema({ locale: schemaLocale, path: PATH, name: title, description })}
        id="about-page-schema"
      />
      <JsonLd
        data={buildFaqPageSchema(faqItems, schemaLocale, PATH, faq.title, description)}
        id="about-faq-schema"
      />
      <JsonLd
        data={buildBreadcrumbListSchema(crumbs, schemaLocale)}
        id="about-breadcrumb-schema"
      />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg" aria-hidden />
        <div className="absolute inset-0 bg-hero-radial" aria-hidden />
        <div className="container-x relative pt-12 sm:pt-16">
          <Breadcrumb locale={locale} items={crumbs} />
          <div className="mx-auto max-w-3xl text-center">
            <span className="chip mb-5">
              <span
                aria-hidden
                className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-neon-violet to-neon-cyan"
              />
              {t('eyebrow')}
            </span>
            <h1 className="bg-gradient-to-br from-white via-slate-100 to-slate-400 bg-clip-text text-3xl font-bold leading-tight tracking-tight text-transparent sm:text-4xl md:text-5xl">
              {title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {t('subtitle')}
            </p>
            <ul className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-2">
              {chips.map((chip) => (
                <li
                  key={chip}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300"
                >
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                  {chip}
                </li>
              ))}
            </ul>
            <ContentUpdated />
          </div>
        </div>
      </section>

      <article className="container-x pb-20 pt-10">
        <div className="mx-auto max-w-3xl">
          {/* ── 先给结论（直答框，供 GEO / AEO 引用） ─────────────────────── */}
          <div className="rounded-2xl border border-neon-cyan/30 bg-gradient-to-br from-neon-cyan/10 via-white/[0.03] to-transparent p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-neon-cyan">
              {t('leadTitle')}
            </p>
            <p className="mt-2 text-base leading-relaxed text-slate-100">{t('lead')}</p>
          </div>

          {/* ── 我们做什么，不做什么 ──────────────────────────────────────── */}
          <section className="mt-12">
            <h2 className="text-center text-xl font-bold tracking-tight text-white sm:text-2xl">
              {boundaries.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-slate-300">
              {boundaries.subtitle}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-neon-violet/30 bg-gradient-to-br from-neon-violet/15 via-neon-violet/5 to-neon-cyan/5 p-6">
                <p className="flex items-center gap-2 text-[15px] font-semibold text-white">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-neon-violet" />
                  {boundaries.doTitle}
                </p>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300">
                  {doItems.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span
                        aria-hidden
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-violet"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <p className="flex items-center gap-2 text-[15px] font-semibold text-white">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                  {boundaries.dontTitle}
                </p>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300">
                  {dontItems.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span
                        aria-hidden
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ── 内容怎么维护 ──────────────────────────────────────────────── */}
          <section className="mt-12">
            <h2 className="text-center text-xl font-bold tracking-tight text-white sm:text-2xl">
              {principles.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-slate-300">
              {principles.subtitle}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {principleItems.map((item, i) => (
                <article key={item.title} className="glass-card">
                  <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-neon-violet/30 to-neon-cyan/20 text-neon-cyan">
                    {principleIcons[i % principleIcons.length]}
                  </div>
                  <h3 className="text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
                </article>
              ))}
            </div>
          </section>

          {/* ── 从这里开始（站点地图） ────────────────────────────────────── */}
          <section id="site-map" className="mt-12">
            <h2 className="text-center text-xl font-bold tracking-tight text-white sm:text-2xl">
              {mapData.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-slate-300">
              {mapData.subtitle}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {mapGroups.map((group) => (
                <article key={group.title} className="glass-card flex flex-col">
                  <p className="flex items-center gap-2.5 text-[15px] font-semibold text-white">
                    {group.tone === 'enterprise' ? (
                      <span aria-hidden className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-neon-green" />
                        <span className="h-1.5 w-1.5 rounded-full bg-neon-amber" />
                      </span>
                    ) : (
                      <span
                        aria-hidden
                        className={`h-1.5 w-1.5 rounded-full ${
                          MAP_TONE_DOT[group.tone] ??
                          'bg-gradient-to-r from-neon-violet to-neon-cyan'
                        }`}
                      />
                    )}
                    {group.title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{group.desc}</p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/5 pt-3">
                    {group.links.map((link) => (
                      <Link
                        key={link.href}
                        href={`/${locale}${link.href}`}
                        className="text-xs text-slate-300 transition hover:text-white"
                      >
                        {link.label}
                        <span aria-hidden className="ml-1 text-slate-500">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* ── 站点信息 ──────────────────────────────────────────────────── */}
          <section className="mt-12">
            <h2 className="text-center text-xl font-bold tracking-tight text-white sm:text-2xl">
              {facts.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-slate-300">
              {facts.subtitle}
            </p>

            <dl className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
              {factRows.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col gap-1 border-t border-white/5 px-5 py-3.5 first:border-t-0 sm:flex-row sm:gap-4"
                >
                  <dt className="shrink-0 text-sm text-slate-400 sm:w-36">{row.label}</dt>
                  <dd className="text-sm leading-relaxed text-slate-200">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* ── 常见疑问（与 FAQPage JSON-LD 一一对应） ───────────────────── */}
          <section className="mt-12">
            <h2 className="text-center text-xl font-bold tracking-tight text-white sm:text-2xl">
              {faq.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-slate-300">
              {faq.subtitle}
            </p>

            <div className="mt-5 space-y-3">
              {faqItems.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <h3 className="text-base font-semibold text-white">{item.q}</h3>
                  <FaqAnswer text={item.a} />
                </div>
              ))}
            </div>
          </section>

          {/* ── 联系 CTA ──────────────────────────────────────────────────── */}
          <section className="mt-14 rounded-2xl border border-neon-violet/35 bg-gradient-to-br from-neon-violet/15 via-neon-cyan/5 to-transparent p-7 text-center sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {cta.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              {cta.desc}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={ENTERPRISE_CONTACT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                {cta.primary}
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
                  <path
                    d="M5 12h14m0 0-4-4m4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <a
                href={ISSUE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                {cta.ghost}
              </a>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              {cta.hint}{' '}
              <Link href={`/${locale}/box`} className={LINK_CLASS}>
                {cta.hintLink}
              </Link>
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
