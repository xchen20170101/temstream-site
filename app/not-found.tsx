import Link from 'next/link';
import { routing } from '@/i18n/routing';

/**
 * Root-level 404 fallback. Renders for URLs that don't carry a valid locale
 * prefix (e.g. `/foo-bar`, `/de`, `/de/wan`). Valid-locale misses such as
 * `/zh/nope` are handled by `app/[locale]/not-found.tsx` via the
 * `[...rest]` catch-all page.
 *
 * Bilingual copy: this fallback sits outside next-intl's locale context, so
 * it shows both Chinese and English and offers a link to each locale home.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <p className="bg-gradient-to-r from-neon-violet to-neon-cyan bg-clip-text text-6xl font-bold text-transparent">
          404
        </p>
        <h1 className="mt-4 text-xl font-semibold text-white">页面找不到了 · Page not found</h1>
        <p className="mt-2 text-slate-400">
          你访问的页面不存在，或者已经被搬到新地址了。
        </p>
        <p className="mt-1 text-slate-400">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link href={`/${routing.defaultLocale}`} className="btn-primary">
            回到首页
          </Link>
          <Link
            href="/en"
            className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:border-white/30 hover:text-white"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
