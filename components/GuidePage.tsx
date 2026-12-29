import Link from 'next/link';
import { JsonLd } from '@/lib/jsonld';
import {
  buildArticleSchema,
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  type Locale,
} from '@/lib/jsonld-schemas';
import { buildBreadcrumbItems, type CrumbSection } from '@/lib/seo';
import { Breadcrumb } from './Breadcrumb';
import { ContentUpdated } from './ContentUpdated';
import { FaqAnswer } from './FaqAnswer';

/**
 * Structured content shapes for the long-tail guide pages
 * (`/compare`, `/performance`, `/devices`, `/troubleshooting`). The copy
 * lives in the `comparePage` / `performancePage` / `devicesPage` /
 * `troubleshootPage` i18n namespaces and is validated at runtime by
 * `rawList` / `rawObject` before rendering, so a malformed translation
 * file fails at the offending key instead of rendering a half-empty page.
 */
export interface GuideTable {
  head: string[];
  rows: string[][];
}

export interface GuideSection {
  /** Anchor id, also used as the React key. */
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: GuideTable;
  /** Closing caveat / callout rendered in a muted box. */
  note?: string;
}

export interface GuideFaqItem {
  q: string;
  a: string;
}

export interface GuideSource {
  label: string;
  url: string;
  /** Short note on what the source verifies. */
  note: string;
}

export interface GuideRelatedLink {
  /** Locale-free pathname, e.g. `/performance`. */
  href: string;
  label: string;
  desc: string;
}

export interface GuideContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Small label above the direct-answer box, e.g. "先给结论". */
  leadTitle: string;
  /** Direct answer paragraph — the passage LLM answer engines quote. */
  lead: string;
  sections: GuideSection[];
  faqTitle: string;
  faq: GuideFaqItem[];
  relatedTitle: string;
  related: GuideRelatedLink[];
  /** Primary-source references (optional; rendered as an h2 section). */
  sourcesTitle?: string;
  sources?: GuideSource[];
}

export interface GuidePageProps {
  locale: string;
  /** Locale-free pathname of the guide, e.g. `/compare`. */
  path: string;
  /** Breadcrumb section key, e.g. `compare`. */
  section: CrumbSection;
  content: GuideContent;
  /** SEO description reused as the Article `description`. */
  description: string;
}

/**
 * Shared renderer for the long-tail guide pages.
 *
 * Page structure:
 *   1. Breadcrumb (visible) + hero (eyebrow / h1 / subtitle / updated)
 *   2. "Direct answer" lead box — one self-contained paragraph that
 *      answers the page's core question, placed before the detail so
 *      both readers and generative engines get the conclusion first.
 *   3. Sections: h2 + paragraphs + bullets + optional table + note.
 *   4. FAQ (details/summary) — mirrored one-to-one by the FAQPage
 *      JSON-LD on the same page.
 *   5. Related internal links.
 *
 * Schema emitted from here: Article, FAQPage, BreadcrumbList. The
 * site-wide Organization / WebSite payloads come from the locale layout.
 * The breadcrumb trail is built once and shared by the visible
 * `<Breadcrumb>` and the JSON-LD payload so the two cannot diverge.
 */
export function GuidePage({
  locale,
  path,
  section,
  content,
  description,
}: GuidePageProps) {
  const crumbs = buildBreadcrumbItems(locale, section);
  const schemaLocale = locale as Locale;

  return (
    <>
      <JsonLd
        data={buildArticleSchema({
          locale: schemaLocale,
          path,
          headline: content.title,
          description,
        })}
        id={`${section}-article-schema`}
      />
      <JsonLd
        data={buildFaqPageSchema(
          content.faq,
          schemaLocale,
          path,
          content.faqTitle,
          description,
        )}
        id={`${section}-faq-schema`}
      />
      <JsonLd
        data={buildBreadcrumbListSchema(crumbs, schemaLocale)}
        id={`${section}-breadcrumb-schema`}
      />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg" aria-hidden />
        <div className="absolute inset-0 bg-hero-radial" aria-hidden />
        <div className="container-x relative pt-12 sm:pt-16">
          <Breadcrumb locale={locale} items={crumbs} />
          <div className="mx-auto max-w-3xl text-center">
            <span className="chip mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-neon-violet" />
              {content.eyebrow}
            </span>
            <h1 className="bg-gradient-to-br from-white via-slate-100 to-slate-400 bg-clip-text text-3xl font-bold leading-tight tracking-tight text-transparent sm:text-4xl">
              {content.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
              {content.subtitle}
            </p>
            <ContentUpdated />
          </div>
        </div>
      </section>

      <article className="container-x pb-20 pt-10">
        <div className="mx-auto max-w-3xl">
          {/* Direct answer */}
          <div className="rounded-2xl border border-neon-cyan/30 bg-gradient-to-br from-neon-cyan/10 via-white/[0.03] to-transparent p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-neon-cyan">
              {content.leadTitle}
            </p>
            <p className="mt-2 text-base leading-relaxed text-slate-100">
              {content.lead}
            </p>
          </div>

          {content.sections.map((sectionItem) => (
            <section key={sectionItem.id} id={sectionItem.id} className="mt-12">
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                {sectionItem.title}
              </h2>

              {sectionItem.paragraphs?.map((p) => (
                <p key={p} className="mt-3 text-sm leading-relaxed text-slate-300">
                  {p}
                </p>
              ))}

              {sectionItem.bullets && sectionItem.bullets.length > 0 && (
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-300">
                  {sectionItem.bullets.map((b) => (
                    <li key={b} className="flex gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-violet"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {sectionItem.table && (
                <div className="glass-card mt-5 overflow-hidden p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-sm">
                      <thead className="border-b border-white/10 bg-white/[0.04] text-slate-200">
                        <tr>
                          {sectionItem.table.head.map((cell) => (
                            <th
                              key={cell}
                              scope="col"
                              className="px-4 py-3 font-medium"
                            >
                              {cell}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-slate-300">
                        {sectionItem.table.rows.map((row) => (
                          <tr
                            key={row.join('|')}
                            className="align-top transition hover:bg-white/[0.03]"
                          >
                            {row.map((cell, cellIndex) =>
                              cellIndex === 0 ? (
                                <th
                                  key={cellIndex}
                                  scope="row"
                                  className="px-4 py-3 font-medium text-white"
                                >
                                  {cell}
                                </th>
                              ) : (
                                <td key={cellIndex} className="px-4 py-3">
                                  {cell}
                                </td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {sectionItem.note && (
                <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-slate-400">
                  {sectionItem.note}
                </p>
              )}
            </section>
          ))}

          {/* FAQ — one-to-one with the FAQPage JSON-LD above */}
          <section className="mt-14">
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {content.faqTitle}
            </h2>
            <div className="mt-5 space-y-3">
              {content.faq.map((item) => (
                <div key={item.q} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
  <h3 className="text-base font-semibold text-white">{item.q}</h3>
  <FaqAnswer text={item.a} />
</div>
              ))}
            </div>
          </section>

          {content.sources && content.sources.length > 0 && content.sourcesTitle && (
            <section className="mt-14">
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                {content.sourcesTitle}
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-slate-300">
                {content.sources.map((src) => (
                  <li key={src.url} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-cyan" />
                    <span>
                      <a href={src.url} target="_blank" rel="noopener noreferrer nofollow" className="font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                        {src.label}
                      </a>
                      {' — '}
                      {src.note}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Related internal links */}
          <section className="mt-14">
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {content.relatedTitle}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {content.related.map((link) => (
                <Link
                  key={link.href}
                  href={`/${locale}${link.href}`}
                  className="glass-card group flex flex-col"
                >
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    {link.label}
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 text-neon-violet transition group-hover:translate-x-0.5"
                      fill="none"
                    >
                      <path
                        d="M5 12h14m0 0-4-4m4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="mt-2 text-xs leading-relaxed text-slate-400">
                    {link.desc}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
