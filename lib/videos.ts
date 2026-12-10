/**
 * Video tutorials embedded from Bilibili.
 *
 * Centralised here for the same reason `lib/downloads.ts` exists: the
 * `bvid` is the single identifier that every embed renders from, and a
 * wrong byte in it silently produces a dead player. Keeping it in one
 * typed object makes the failure mode a build error rather than a black
 * box on the tutorial page.
 *
 * `cover` is a **self-hosted** copy under `public/videos/`, not the
 * `i0.hdslb.com` archive URL. Bilibili's CDN hotlink-protects archive
 * images (an unreferred request can answer 403), so pointing an `<img>`
 * at it is a coin flip that fails silently and leaves a broken box.
 * The local copy is 1280×720, matching the player's 16:9 frame.
 *
 * `href` is the canonical watch URL, used for the "open on Bilibili"
 * escape hatch. It is deliberately the plain watch URL — the `vd_source`
 * share-tracking query only makes sense in the context of one user's
 * share link and would leak that fingerprint onto every page view.
 */
export type VideoEntry = {
  /** Bilibili video id, e.g. `BV1TDCvzMENw`. */
  bvid: string;
  /**
   * 1-based part index for multi-part (合集) videos. Omitted for
   * single-part uploads, in which case the player defaults to `page=1`.
   */
  page?: number;
  /** Human-readable title, reused as the iframe's accessible name. */
  title: string;
  /** Root-relative path to the self-hosted cover image. */
  cover: string;
  /** Display duration, `m:ss`. */
  duration: string;
  /** Canonical watch URL on bilibili.com. */
  href: string;
};

/**
 * The WAN (广域网) install walkthrough: install Sunshine → register on
 * the management portal → restart → sign in from Moonlight.
 *
 * Shown on `/zh/tutorial` only.
 */
export const TUTORIAL_VIDEO: VideoEntry = {
  bvid: 'BV1TDCvzMENw',
  title: 'temstream Sunshine 端安装使用教程',
  cover: '/videos/wan-tutorial.jpg',
  duration: '2:50',
  href: 'https://www.bilibili.com/video/BV1TDCvzMENw',
};
