'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { routing } from '@/i18n/routing';

export function LocaleSwitcher() {
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const [isPending, startTransition] = useTransition();

  // Match the first path segment exactly — a `startsWith('/en')` check
  // would misclassify locale-free paths such as `/enterprise-lan` as English.
  const segments = pathname.split('/');
  const segmentLocale = routing.locales.find((l) => l === segments[1]);
  const currentLocale: string = segmentLocale ?? routing.defaultLocale;

  function onChange(next: string) {
    if (next === currentLocale) return;
    const nextSegments = [...segments];
    if (segmentLocale) {
      nextSegments[1] = next;
    } else {
      nextSegments.splice(1, 0, next);
    }
    const target = nextSegments.join('/') || `/${next}`;
    startTransition(() => router.replace(target));
  }

  return (
    <div className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] p-0.5 text-xs">
      {routing.locales.map((loc) => {
        const active = loc === currentLocale;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => onChange(loc)}
            disabled={isPending}
            className={`min-w-[40px] rounded-full px-2.5 py-1 font-medium uppercase transition ${
              active
                ? 'bg-gradient-to-r from-neon-violet to-neon-cyan text-white shadow-neon'
                : 'text-slate-300 hover:text-white'
            }`}
            aria-pressed={active}
          >
            {loc}
          </button>
        );
      })}
    </div>
  );
}