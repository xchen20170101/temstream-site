import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Logo } from './Logo';

/**
 * Site footer. Server component: reads the `footer` namespace via
 * `getTranslations` (no client JS needed, and the copyright year is
 * rendered once on the server instead of risking a hydration mismatch
 * across New Year).
 *
 * Exposes grouped internal links to every content page (WAN / Personal
 * LAN / guides / more) so visitors and crawlers can reach the download,
 * tutorial, FAQ and long-tail guide pages without going back to the
 * navbar.
 */
export async function Footer({ locale }: { locale: string }) {
  const t = await getTranslations('footer');
  const year = new Date().getFullYear();

  const groups = [
    {
      title: t('groups.wan.title'),
      links: [
        { href: `/${locale}/download`, label: t('links.download') },
        { href: `/${locale}/tutorial`, label: t('links.tutorial') },
        { href: `/${locale}/faq`, label: t('links.faq') },
      ],
    },
    {
      title: t('groups.lan.title'),
      links: [
        { href: `/${locale}/lan-download`, label: t('links.download') },
        { href: `/${locale}/lan-tutorial`, label: t('links.tutorial') },
        { href: `/${locale}/lan-faq`, label: t('links.faq') },
      ],
    },
    {
      title: t('groups.guides.title'),
      links: [
        { href: `/${locale}/compare`, label: t('links.compare') },
        { href: `/${locale}/performance`, label: t('links.performance') },
        { href: `/${locale}/devices`, label: t('links.devices') },
        {
          href: `/${locale}/troubleshooting`,
          label: t('links.troubleshooting'),
        },
      ],
    },
    {
      title: t('groups.more.title'),
      links: [
        { href: `/${locale}/enterprise-lan`, label: t('links.enterprise') },
        { href: `/${locale}/box`, label: t('links.box') },
        { href: `/${locale}/box-faq`, label: t('links.boxFaq') },
        { href: `/${locale}/about`, label: t('links.about') },
      ],
    },
  ];

  return (
    <footer className="mt-24 border-t border-white/5 bg-bg-surface/40">
      <div className="container-x py-12">
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-xs text-xs text-slate-500">{t('disclaimer')}</p>
          </div>

          <nav
            aria-label={t('navAria')}
            className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4 sm:gap-x-10"
          >
            {groups.map((group) => (
              <div key={group.title}>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {group.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-xs text-slate-500 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/5 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} temstream · {locale.toUpperCase()}</span>
        </div>
      </div>
    </footer>
  );
}
