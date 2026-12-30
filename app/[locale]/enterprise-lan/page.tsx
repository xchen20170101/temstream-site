import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { makeAlternates, makeOpenGraph, makeTwitter, buildBreadcrumbItems } from '@/lib/seo';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/lib/jsonld';
import { buildBreadcrumbListSchema, type Locale } from '@/lib/jsonld-schemas';
import { ENTERPRISE_CONTACT_URL } from '@/lib/site-config';
import { rawList, rawObject } from '@/lib/i18n';

/**
 * 企业局域网（Enterprise LAN）产品介绍页（双语）。
 *
 * 与 /lan（个人局域网：Sunshine + Moonlight 同子网直连）是两条产品线：
 * 本页介绍 temstream 企业局域网串流集中管理平台 —— Web 管理端统一纳管
 * 机箱 / 节点 / 设备，按人分配权限，Redfish 调度电源，客户端登录即用。
 *
 * 文案位于 `enterpriseLan` 命名空间（zh.json / en.json）。
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('enterpriseLan');
  const title = t('seoTitle');
  const description = t('seoDescription');
  return {
    title,
    description,
    alternates: makeAlternates(locale, '/enterprise-lan'),
    openGraph: makeOpenGraph({ title, description, locale, path: '/enterprise-lan' }),
    twitter: makeTwitter({ title, description }),
  };
}

interface Item {
  title: string;
  desc: string;
}

function SectionHeading({
  title,
  subtitle,
  id,
}: {
  title: string;
  subtitle: string;
  id?: string;
}) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <h2 id={id} className="text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">{subtitle}</p>
    </div>
  );
}

function NodeIcon({ kind }: { kind: 'admin' | 'server' | 'client' }) {
  if (kind === 'admin') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <rect x="3" y="4" width="18" height="7" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="3" y="13" width="18" height="7" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'server') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 7h6M9 11h6M9 15h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="16" cy="18" r="1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
      <rect x="2" y="4" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="16" y="9" width="6" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 18h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function NodeBox({
  kind,
  title,
  tag,
  desc,
  highlight,
}: {
  kind: 'admin' | 'server' | 'client';
  title: string;
  tag: string;
  desc: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`w-full rounded-xl border p-4 ${
        highlight
          ? 'border-neon-green/45 bg-neon-green/[0.08] shadow-[0_0_30px_-12px_rgba(52,211,153,0.7)]'
          : 'border-white/10 bg-white/[0.03]'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            highlight ? 'bg-neon-green/20 text-neon-green' : 'bg-white/5 text-slate-200'
          }`}
        >
          <NodeIcon kind={kind} />
        </span>
        <p className="text-base font-semibold text-white">{title}</p>
      </div>
      <p className="mt-2 text-xs font-medium text-neon-green">{tag}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{desc}</p>
    </div>
  );
}

export default async function EnterpriseLanPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;

  setRequestLocale(rawLocale);
  const t = await getTranslations('enterpriseLan');

  const pills = rawList<string>(t.raw('pills'), 'enterpriseLan.pills');
  const whyItems = rawList<Item>(t.raw('why.items'), 'enterpriseLan.why.items');
  const capabilityItems = rawList<Item>(t.raw('capabilities.items'), 'enterpriseLan.capabilities.items');
  const scenarioItems = rawList<Item>(t.raw('scenarios.items'), 'enterpriseLan.scenarios.items');

  const product = rawObject<{
    eyebrow: string;
    title: string;
    subtitle: string;
    imageAlt: string;
    highlights: Item[];
    specsTitle: string;
    specs: { label: string; value: string }[];
    note: string;
  }>(t.raw('product'), 'enterpriseLan.product');
  const productHighlights = rawList<Item>(product.highlights, 'enterpriseLan.product.highlights');
  const productSpecs = rawList<{ label: string; value: string }>(product.specs, 'enterpriseLan.product.specs');

  const deployRows = [
    {
      component: t('deploy.admin.title'),
      location: t('deploy.admin.tag'),
      duty: t('deploy.admin.desc'),
    },
    {
      component: t('deploy.server.title'),
      location: t('deploy.server.tag'),
      duty: t('deploy.server.desc'),
    },
    {
      component: t('deploy.client.title'),
      location: t('deploy.client.tag'),
      duty: t('deploy.client.desc'),
    },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbListSchema(
          buildBreadcrumbItems(rawLocale, 'enterprise'),
          rawLocale as Locale,
        )}
        id="enterprise-lan-breadcrumb"
      />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg" aria-hidden />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(52,211,153,0.18),transparent_70%)]"
          aria-hidden
        />
        <div className="container-x relative pb-10 pt-12 sm:pt-16">
          <Breadcrumb locale={rawLocale} items={buildBreadcrumbItems(rawLocale, 'enterprise')} />
          <div className="mx-auto max-w-3xl text-center">
            <span className="chip mb-5 border-neon-green/30 bg-neon-green/10 text-neon-green">
              <span className="h-1.5 w-1.5 animate-pulseGlow rounded-full bg-neon-green" />
              {t('eyebrow')}
            </span>
            <h1 className="bg-gradient-to-br from-white via-slate-100 to-slate-400 bg-clip-text text-3xl font-bold leading-tight tracking-tight text-transparent sm:text-4xl md:text-5xl">
              {t('title')}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base font-medium leading-relaxed text-neon-green sm:text-lg">
              {t('slogan')}
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {t('description')}
            </p>
          </div>

          <ul className="mx-auto mt-7 flex max-w-2xl flex-wrap items-center justify-center gap-2">
            {pills.map((pill) => (
              <li
                key={pill}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-neon-green" />
                {pill}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={ENTERPRISE_CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neon-green to-neon-cyan px-5 py-2.5 text-sm font-semibold text-bg-base shadow-[0_0_30px_-5px_rgba(52,211,153,0.55)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-neon-green/60"
            >
              {t('ctaPrimary')}
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
                <path
                  d="M5 12h14m0 0-4-4m4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a href="#capabilities" className="btn-ghost">
              {t('ctaSecondary')}
            </a>
          </div>
        </div>
      </section>

      {/* ── 为什么需要 ───────────────────────────────────────────────────── */}
      <section className="container-x py-14 sm:py-16">
        <SectionHeading title={t('why.title')} subtitle={t('why.subtitle')} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {whyItems.map((item, i) => (
            <article
              key={item.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm transition hover:border-neon-green/30"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-neon-green/10 text-xs font-semibold text-neon-green">
                0{i + 1}
              </span>
              <h3 className="mt-4 text-base font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── 核心能力 ─────────────────────────────────────────────────────── */}
      <section id="capabilities" className="container-x py-14 sm:py-16">
        <SectionHeading title={t('capabilities.title')} subtitle={t('capabilities.subtitle')} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {capabilityItems.map((item, i) => (
            <article
              key={item.title}
              className="glass-card flex h-full flex-col border-neon-green/15"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-neon-green/30 to-neon-cyan/10 text-neon-green">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                    <path
                      d="m5 12.5 4.5 4.5L19 7.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="font-mono text-xs tracking-widest text-slate-500">
                  0{i + 1}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── 产品展示：EM24 24 口简易管理单元 ─────────────────────────────── */}
      <section id="hardware" className="container-x py-14 sm:py-16">
        <SectionHeading title={product.title} subtitle={product.subtitle} />
        <div className="grid items-center gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-neon-green/20 bg-white/[0.02]">
            <Image
              src="/images/em24-product.webp"
              alt={product.imageAlt}
              width={1672}
              height={941}
              className="h-auto w-full"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-neon-green">
              {product.eyebrow}
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {productHighlights.map((item) => (
                <li
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-semibold text-white">{product.specsTitle}</h3>
          <div className="glass-card mt-4 overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {productSpecs.map((row) => (
                    <tr key={row.label} className="align-top">
                      <th scope="row" className="w-44 px-4 py-3 font-medium text-white">
                        {row.label}
                      </th>
                      <td className="px-4 py-3">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">{product.note}</p>
        </div>
      </section>

      {/* ── 部署形态与系统组成 ───────────────────────────────────────────── */}
      <section className="container-x py-14 sm:py-16">
        <SectionHeading title={t('deploy.title')} subtitle={t('deploy.subtitle')} />
        <div className="grid gap-5 lg:grid-cols-5">
          {/* 组件拓扑示意图 */}
          <div className="rounded-2xl border border-neon-green/20 bg-neon-green/[0.03] p-5 sm:p-6 lg:col-span-2">
            <div className="flex flex-col items-center">
              <div className="w-full max-w-sm">
                <NodeBox
                  kind="admin"
                  title={t('deploy.admin.title')}
                  tag={t('deploy.admin.tag')}
                  desc={t('deploy.admin.desc')}
                  highlight
                />
              </div>
              <div className="flex flex-col items-center py-2.5" aria-hidden>
                <span className="h-4 w-px bg-neon-green/40" />
                <span className="my-1 rounded-full border border-neon-green/25 bg-neon-green/10 px-2.5 py-0.5 text-[10px] text-neon-green">
                  {t('deploy.linkLabel')}
                </span>
                <span className="h-4 w-px bg-neon-green/40" />
                <svg viewBox="0 0 12 8" className="h-2 w-3 text-neon-green/70" fill="none">
                  <path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="grid w-full gap-4 sm:grid-cols-2">
                <NodeBox
                  kind="server"
                  title={t('deploy.server.title')}
                  tag={t('deploy.server.tag')}
                  desc={t('deploy.server.desc')}
                />
                <NodeBox
                  kind="client"
                  title={t('deploy.client.title')}
                  tag={t('deploy.client.tag')}
                  desc={t('deploy.client.desc')}
                />
              </div>
            </div>
          </div>

          {/* 组件职责表 */}
          <div className="overflow-hidden rounded-2xl border border-white/10 lg:col-span-3">
            <table className="h-full w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03]">
                  <th className="px-4 py-3 font-medium text-slate-200">
                    {t('deploy.tableComponent')}
                  </th>
                  <th className="px-4 py-3 font-medium text-slate-200">
                    {t('deploy.tableLocation')}
                  </th>
                  <th className="px-4 py-3 font-medium text-neon-green">
                    {t('deploy.tableDuty')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {deployRows.map((row) => (
                  <tr key={row.component} className="align-top">
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-white">
                      {row.component}
                    </td>
                    <td className="px-4 py-4 text-slate-300">{row.location}</td>
                    <td className="bg-neon-green/[0.03] px-4 py-4 leading-relaxed">
                      {row.duty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-neon-green/20 bg-neon-green/[0.05] p-4 text-sm leading-relaxed text-slate-300 sm:p-5">
          <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neon-green/15 text-neon-green">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
              <path
                d="M12 8h.01M11 12h1v4h1"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </span>
          <p>{t('deploy.note')}</p>
        </div>
      </section>

      {/* ── 典型场景 ─────────────────────────────────────────────────────── */}
      <section className="container-x py-14 sm:py-16">
        <SectionHeading title={t('scenarios.title')} subtitle={t('scenarios.subtitle')} />
        <div className="grid gap-4 md:grid-cols-3">
          {scenarioItems.map((item, i) => (
            <article
              key={item.title}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-neon-green/[0.08] via-transparent to-transparent p-6 transition hover:border-neon-green/30"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute right-4 top-3 select-none font-mono text-5xl font-bold leading-none text-white/[0.05]"
              >
                0{i + 1}
              </span>
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── 开源基座 + 联系 CTA ──────────────────────────────────────────── */}
      <section className="container-x pb-20">
        <div className="relative overflow-hidden rounded-2xl border border-neon-green/30 bg-gradient-to-br from-neon-green/15 via-neon-green/5 to-transparent p-6 backdrop-blur sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                {t('closing.title')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{t('closing.desc')}</p>
              <p className="mt-2 text-sm text-neon-green">{t('closing.ctaHint')}</p>
            </div>
            <a
              href={ENTERPRISE_CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-gradient-to-r from-neon-green to-neon-cyan px-5 py-2.5 text-sm font-semibold text-bg-base shadow-[0_0_30px_-5px_rgba(52,211,153,0.55)] transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-neon-green/60 lg:self-auto"
            >
              {t('closing.ctaLabel')}
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
                <path
                  d="M7 17 17 7m0 0H9m8 0v8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
          <div className="mt-6 border-t border-neon-green/15 pt-4">
            <Link
              href={`/${rawLocale}/lan`}
              className="text-xs text-slate-400 underline-offset-4 transition hover:text-white hover:underline"
            >
              {rawLocale === 'zh'
                ? '只是个人或家庭场景？看看个人局域网方案 →'
                : 'Just a personal or home setup? See the Personal LAN solution →'}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
