import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { rawObject } from '@/lib/i18n';

export type SectionKey = 'wan' | 'lan' | 'box';

interface SectionContextProps {
  locale: string;
  section: SectionKey;
  /**
   * Optional override for the "switch to" target. Defaults to the other
   * section's overview page. Pass an explicit href to override (e.g. when
   * the user is already on an overview page and we want to skip the link).
   */
  switchHref?: string;
}

type SectionCopy = {
  sectionName: string;
  sectionShort: string;
  desc: string;
  switchTo: string;
  overview: string;
};

/**
 * Persistent context bar that sits at the top of every non-home page to make
 * the current section (WAN / LAN / Box) unambiguous. Renders a "switch to the
 * other section" link on the right so the user can hop between sections
 * without using the top nav.
 *
 * Copy lives in the `sectionContext` i18n namespace (zh/en).
 */
export async function SectionContext({ locale, section, switchHref }: SectionContextProps) {
  const t = await getTranslations('sectionContext');
  const copy = rawObject<SectionCopy>(t.raw(section), `sectionContext.${section}`);

  const isBox = section === 'box';
  const isWan = section === 'wan';
  const isLan = section === 'lan';
  // `box` jumps back to the locale home; wan/lan switch to the other section.
  const other: SectionKey = isWan ? 'lan' : isLan ? 'wan' : 'wan';

  // 调色板：WAN = violet/pink，LAN = cyan，Box = amber（硬件专属的暖色调）
  const accentBorder = isBox
    ? 'border-neon-amber/40'
    : isWan
      ? 'border-neon-violet/35'
      : 'border-neon-cyan/35';
  const accentBg = isBox
    ? 'from-neon-amber/25 via-neon-amber/5 to-transparent'
    : isWan
      ? 'from-neon-violet/20 via-neon-violet/5 to-transparent'
      : 'from-neon-cyan/20 via-neon-cyan/5 to-transparent';
  const badgeBg = isBox
    ? 'from-neon-amber/40 to-neon-amber-soft/25 text-white shadow-neon-amber'
    : isWan
      ? 'from-neon-violet/35 to-neon-pink/25 text-white'
      : 'from-neon-cyan/35 to-neon-cyan/15 text-white';
  const accentText = isBox ? 'text-neon-amber' : isWan ? 'text-neon-violet' : 'text-neon-cyan';

  // Default "switch to" target: box goes to the locale home, others to the
  // opposite section's overview.
  const resolvedSwitchHref = isBox ? `/${locale}` : (switchHref ?? `/${locale}/${other}`);

  return (
    <div
      role="region"
      aria-label={`${t('ariaPrefix')}${copy.sectionShort}`}
      className={`relative mx-auto mb-8 flex w-full max-w-5xl flex-col gap-3 overflow-hidden rounded-2xl border ${accentBorder} bg-gradient-to-r ${accentBg} p-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5`}
    >
      {/* Left: section identity */}
      <div className="flex items-center gap-3">
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${badgeBg} shadow-neon`}
        >
          {isBox ? (
            // 盒子 / 主机图标
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <rect x="3" y="5" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" />
              <path d="M3 10h18" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="7" cy="13.5" r="0.9" fill="currentColor" />
              <path d="M8 20h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ) : isWan ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <path
                d="M5 13a10 10 0 0 1 14 0"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M8.5 16.5a5 5 0 0 1 7 0"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M12 20h.01"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-slate-400">{t('youAreIn')}</p>
          <p className="text-base font-semibold text-white sm:text-lg">{copy.sectionName}</p>
          <p className="mt-0.5 hidden text-xs text-slate-300 sm:block">{copy.desc}</p>
        </div>
      </div>

      {/* Right: section actions */}
      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
        <Link
          href={`/${locale}/${section}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
            <path
              d="M4 6h6v6H4zM14 6h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
          {copy.overview}
        </Link>
        <Link
          href={resolvedSwitchHref}
          className={`inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium transition hover:border-white/25 hover:bg-white/[0.08] ${accentText} hover:text-white`}
        >
          {copy.switchTo}
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
            <path
              d="M5 12h14m0 0-4-4m4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
}
