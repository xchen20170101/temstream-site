import { notFound } from 'next/navigation';

/**
 * Catch-all for unknown paths under a valid locale prefix (e.g. `/zh/nope`
 * or `/en/foo/bar`).
 *
 * Without this route such paths match nothing inside `app/[locale]/`, so
 * Next.js falls back to the root `app/not-found.tsx` (English, error shell,
 * no Navbar/Footer, no `lang`). Throwing `notFound()` from a page inside
 * the `[locale]` segment instead lets `app/[locale]/not-found.tsx` handle
 * it — localized copy, wrapped in the locale layout.
 *
 * Unknown locale prefixes (`/de`, `/foo-bar`) still end up on the root
 * 404, because `app/[locale]/layout.tsx` rejects them before this page runs.
 */
export default function CatchAllNotFound() {
  notFound();
}
