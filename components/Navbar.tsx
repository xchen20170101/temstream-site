'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Logo } from './Logo';
import { LocaleSwitcher } from './LocaleSwitcher';

type SectionTone = 'default' | 'wan' | 'lan' | 'enterprise' | 'box';

type NavLink = {
  href: string;
  /**
   * Translation key. Restricted to the union the i18n `nav` namespace
   * actually defines; pass `null` for entries that are locale-conditional,
   * in which case the entry is only rendered when the translation exists.
   */
  key: 'home' | 'wan' | 'lan' | 'enterprise' | 'box' | null;
  /**
   * Visual style hint. `wan` renders with the violet accent, `lan` with
   * the cyan accent, `enterprise` with the green accent, and `box` with
   * amber, so the sections read as parallel rather than as sibling list
   * items.
   */
  tone: SectionTone;
};

type ToneStyle = {
  tab: string;
  bar: string;
  idleText: string;
};

const links: NavLink[] = [
  { href: '/', key: 'home', tone: 'default' },
  { href: '/wan', key: 'wan', tone: 'wan' },
  { href: '/lan', key: 'lan', tone: 'lan' },
  { href: '/enterprise-lan', key: 'enterprise', tone: 'enterprise' },
  { href: '/box', key: 'box', tone: 'box' },
];

const IDLE_TAB = 'text-slate-300 hover:text-white hover:bg-white/[0.06]';

/**
 * Top-level navigation.
 *
 * Desktop (`md+`): horizontal tabs with a solid active fill, 2px bottom
 * indicator in the section colour and a soft glow.
 * Mobile (`<md`): the horizontal nav is hidden and a hamburger button
 * opens a dropdown panel with the same entries, so phones and small
 * tablets keep a way into /wan, /lan, /enterprise-lan and /box.
 *
 * The active state uses plain links (not ARIA tabs): this is site
 * navigation, so `aria-current="page"` is the correct semantics.
 */
export function Navbar({ locale }: { locale: string }) {
  const t = useTranslations('nav');
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);

  // Strip the locale prefix only when it is a whole leading path segment:
  // `/ent...` must not be treated as the `/en` locale (a plain
  // `startsWith('/' + locale)` would do exactly that).
  const escapedLocale = locale.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const normalized = pathname.replace(new RegExp(`^/${escapedLocale}(?=/|$)`), '') || '/';

  // Close the mobile panel on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close on Escape while the mobile panel is open.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const items = links
    .map((link, idx) => {
      // Locale-conditional entries whose translation is missing are
      // skipped entirely.
      if (link.key !== null && !t.has(link.key)) return null;

      // Section links highlight whenever the user is on any page
      // belonging to that section, not just the overview page exactly.
      const active =
        link.tone === 'wan'
          ? normalized === '/wan' ||
            normalized === '/download' ||
            normalized === '/tutorial' ||
            normalized === '/faq'
          : link.tone === 'lan'
            ? normalized === '/lan' || normalized.startsWith('/lan-')
            : link.tone === 'enterprise'
              ? normalized === '/enterprise-lan' ||
                normalized.startsWith('/enterprise-lan/')
              : link.tone === 'box'
                ? normalized === '/box' || normalized.startsWith('/box-')
                : normalized === link.href;

      const toneStyle: ToneStyle = (() => {
        if (link.tone === 'wan') {
          return active
            ? {
                tab: 'bg-neon-violet/25 text-white shadow-[0_0_18px_-4px_rgba(139,92,246,0.6)]',
                bar: 'bg-neon-violet shadow-[0_0_10px_rgba(139,92,246,0.9)]',
                idleText: 'text-neon-violet/80',
              }
            : {
                tab: 'text-neon-violet/70 hover:text-neon-violet hover:bg-neon-violet/10',
                bar: 'bg-transparent',
                idleText: '',
              };
        }
        if (link.tone === 'lan') {
          return active
            ? {
                tab: 'bg-neon-cyan/25 text-white shadow-[0_0_18px_-4px_rgba(34,211,238,0.6)]',
                bar: 'bg-neon-cyan shadow-[0_0_10px_rgba(34,211,238,0.9)]',
                idleText: 'text-neon-cyan/80',
              }
            : {
                tab: 'text-neon-cyan/70 hover:text-neon-cyan hover:bg-neon-cyan/10',
                bar: 'bg-transparent',
                idleText: '',
              };
        }
        if (link.tone === 'enterprise') {
          return active
            ? {
                tab: 'bg-neon-green/25 text-white shadow-[0_0_18px_-4px_rgba(52,211,153,0.6)]',
                bar: 'bg-neon-green shadow-[0_0_10px_rgba(52,211,153,0.9)]',
                idleText: 'text-neon-green/80',
              }
            : {
                tab: 'text-neon-green/70 hover:text-neon-green hover:bg-neon-green/10',
                bar: 'bg-transparent',
                idleText: '',
              };
        }
        if (link.tone === 'box') {
          return active
            ? {
                tab: 'bg-neon-amber/25 text-white shadow-[0_0_18px_-4px_rgba(245,158,11,0.6)]',
                bar: 'bg-neon-amber shadow-[0_0_10px_rgba(245,158,11,0.9)]',
                idleText: 'text-neon-amber/80',
              }
            : {
                tab: 'text-neon-amber/70 hover:text-neon-amber hover:bg-neon-amber/10',
                bar: 'bg-transparent',
                idleText: '',
              };
        }
        return active
          ? {
              tab: 'bg-white/15 text-white shadow-[0_0_18px_-6px_rgba(255,255,255,0.5)]',
              bar: 'bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]',
              idleText: 'text-slate-200',
            }
          : {
              tab: 'text-slate-400 hover:text-white hover:bg-white/5',
              bar: 'bg-transparent',
              idleText: '',
            };
      })();

      const showSeparator = idx > 0 && links[idx - 1].tone !== link.tone;
      const href = link.href === '/' ? `/${locale}` : `/${locale}${link.href}`;
      const label = link.key !== null ? t(link.key) : '';

      return { link, active, toneStyle, showSeparator, href, label };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-bg-base/70 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <Link href={`/${locale}`} className="flex shrink-0 items-center" aria-label={t('homeAria')}>
          <Logo>temstream</Logo>
        </Link>

        <nav aria-label={t('menuLabel')} className="hidden items-stretch gap-1 md:flex">
          {items.map(({ link, active, toneStyle, showSeparator, href, label }) => (
            <span key={link.href} className="flex items-stretch">
              {showSeparator && (
                <span aria-hidden className="mx-1 w-px self-stretch bg-white/15" />
              )}
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex items-center px-2.5 text-[13px] font-medium transition lg:px-4 lg:text-sm ${toneStyle.tab}`}
              >
                <span>{label}</span>
                {/* 2px bottom indicator: solid section colour when active,
                    transparent when idle. Always rendered so the active
                    tab does not shift the layout. */}
                <span
                  aria-hidden
                  className={`pointer-events-none absolute inset-x-2 bottom-0 h-0.5 rounded-full transition-colors ${toneStyle.bar}`}
                />
              </Link>
            </span>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LocaleSwitcher />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan/70 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t('menuClose') : t('menuOpen')}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
              {open ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label={t('menuLabel')}
          className="border-t border-white/5 bg-bg-base/95 backdrop-blur-md md:hidden"
        >
          <ul className="container-x flex flex-col gap-1 py-3">
            {items.map(({ link, active, toneStyle, href, label }) => (
              <li key={link.href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active ? toneStyle.tab : IDLE_TAB
                  }`}
                >
                  <span>{label}</span>
                  <span
                    aria-hidden
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? toneStyle.bar.split(' ')[0] : 'bg-transparent'
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
