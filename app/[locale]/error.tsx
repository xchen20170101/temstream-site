'use client';

import Link from 'next/link';

/**
 * Route-level error boundary for pages under `[locale]` (server component
 * errors that are not `notFound()`). Bilingual copy because the boundary
 * sits outside the next-intl provider's error-free render path.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="bg-gradient-to-r from-neon-violet to-neon-cyan bg-clip-text text-5xl font-bold text-transparent">
        500
      </p>
      <h1 className="mt-4 text-xl font-semibold text-white sm:text-2xl">
        页面出了点问题 · Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        请稍后重试；如果问题持续存在，请刷新页面。
        <br />
        Please try again. If the problem persists, reload the page.
      </p>
      {error.digest && (
        <p className="mt-2 text-xs text-slate-500">Error ID: {error.digest}</p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => reset()} className="btn-primary">
          重试 · Try again
        </button>
        <Link
          href="/zh"
          className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:border-white/30 hover:text-white"
        >
          回到首页 · Back to home
        </Link>
      </div>
    </div>
  );
}
