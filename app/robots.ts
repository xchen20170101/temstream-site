import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-config';

/**
 * robots.txt served from `/robots.txt`.
 *
 * - Global `*` rule: allow all well-behaved crawlers, block only future
 *   API routes. Do NOT block `/_next/`: crawlers need `/_next/static` JS
 *   and CSS to render pages, and a blocked renderer can hurt indexing.
 * - Explicit per-engine rules for the four Chinese search engines
 *   (Baidu / Sogou / 360 / Shenma). They inherit the same `disallow`
 *   list as the global rule but are listed individually so that
 *   site-owner tools (Baidu Zhanzhang, Sogou Webmaster, etc.) can show
 *   that we are intentionally allowing them, and so that future
 *   per-engine tweaks (e.g. a stricter crawl-delay) are easy to add
 *   without rewriting the wildcard rule.
 * - Explicit rules for the main AI / generative-engine crawlers (GEO):
 *   GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot,
 *   Google-Extended, Applebot-Extended, CCBot. They are intentionally
 *   ALLOWED — the site's goal is to be quoted and cited by answer
 *   engines — and are listed one by one so that the allow decision is
 *   explicit in the file (and reviewable in a diff) instead of relying
 *   on the `*` wildcard alone.
 * - `Sitemap` is read by every major crawler and takes priority over
 *   any sitemap declared inside the global rules block.
 * - `Host` is the canonical production domain. We default to
 *   `temstream.cloud` because `temstream-site.vercel.app` is not
 *   reachable from mainland China.
 */

/**
 * AI crawlers explicitly allowed to fetch the site. Keep this list in
 * sync with the "robots.txt 没有 AI 爬虫策略" item in
 * SEO_GEO_AEO_ANALYSIS.md when adding new engines.
 */
const AI_CRAWLERS = [
  'GPTBot', // OpenAI training
  'OAI-SearchBot', // OpenAI search / citations
  'ChatGPT-User', // ChatGPT on-demand fetch
  'ClaudeBot', // Anthropic
  'PerplexityBot', // Perplexity
  'Google-Extended', // Gemini / Vertex grounding
  'Applebot-Extended', // Apple Intelligence
  'CCBot', // Common Crawl (feeds many LLMs)
] as const;

export default function robots(): MetadataRoute.Robots {
  const disallow = ['/api/'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow,
      },
      {
        userAgent: 'Baiduspider',
        allow: '/',
        disallow,
      },
      {
        userAgent: 'Sogou Pic Spider',
        allow: '/',
        disallow,
      },
      {
        userAgent: 'Sogou web spider',
        allow: '/',
        disallow,
      },
      {
        userAgent: '360Spider',
        allow: '/',
        disallow,
      },
      {
        userAgent: 'HaosouSpider',
        allow: '/',
        disallow,
      },
      {
        userAgent: 'YisouSpider',
        allow: '/',
        disallow,
      },
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}