'use client';

import { useState } from 'react';
import type { VideoEntry } from '@/lib/videos';

/**
 * Click-to-load Bilibili player.
 *
 * Deliberately **not** a bare `<iframe>`. Mounting Bilibili's player on
 * first paint pulls a few hundred KB of third-party JS, sets cookies and
 * fires analytics on every visit — even from visitors who never press
 * play — and it competes with the page's LCP. Instead we render a static
 * poster and only inject the iframe after a real user gesture.
 *
 * That gesture is also why `autoplay=1` is worth passing: browsers allow
 * playback when the navigation is user-initiated, so the click lands the
 * visitor directly in a playing video rather than on a paused player
 * they have to click a second time. (It is still not a guarantee —
 * Safari can refuse — hence the explicit "open on Bilibili" link.)
 *
 * The player itself is Bilibili's official external player
 * (`player.bilibili.com/player.html`), which is the sanctioned embedding
 * path. Two constraints come with it and cannot be worked around from
 * our side:
 *   1. The uploader can turn off 站外播放; when that happens the frame
 *      renders an inline error instead of video. The link below the
 *      player is the escape hatch for exactly that case.
 *   2. `high_quality=1` only takes effect for a visitor already signed
 *      in on bilibili.com — anonymous viewers are capped at 480p/720p.
 *
 * Rendered only on the Chinese locale; the English tutorial page omits
 * it entirely rather than showing a Mandarin-narrated video.
 */
export function BilibiliEmbed({
  video,
  playLabel,
  openLabel,
}: {
  video: VideoEntry;
  /** Accessible name for the poster button ("播放视频教程"). */
  playLabel: string;
  /** Label for the escape-hatch link ("在 B 站观看"). */
  openLabel: string;
}) {
  const [loaded, setLoaded] = useState(false);

  const src =
    'https://player.bilibili.com/player.html' +
    `?bvid=${encodeURIComponent(video.bvid)}` +
    `&page=${video.page ?? 1}` +
    '&autoplay=1&high_quality=1&danmaku=1';

  return (
    <div className="mx-auto max-w-4xl">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black/50 shadow-[0_20px_60px_-30px_rgba(139,92,246,0.6)]">
        {loaded ? (
          <iframe
            src={src}
            title={video.title}
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            aria-label={playLabel}
            className="group absolute inset-0 h-full w-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neon-cyan/70"
          >
            {/* Static poster: self-hosted, so no third-party request and
                no hotlink-protection 403. Decorative — the caption below
                and the button's aria-label carry the meaning. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.cover}
              alt=""
              width={1280}
              height={720}
              className="h-full w-full object-cover"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent transition group-hover:from-black/65"
            />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-neon-violet to-neon-cyan text-white shadow-neon transition duration-200 group-hover:scale-105"
            >
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
                <path d="M8 5.14v13.72a.6.6 0 0 0 .92.5l10.5-6.86a.6.6 0 0 0 0-1L8.92 4.64A.6.6 0 0 0 8 5.14Z" />
              </svg>
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-3 right-3 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-medium tabular-nums text-white/90"
            >
              {video.duration}
            </span>
          </button>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-400">
        <span className="truncate">{video.title}</span>
        <a
          href={video.href}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-slate-300 underline-offset-4 transition hover:text-white hover:underline"
        >
          {openLabel} ↗
        </a>
      </div>
    </div>
  );
}
