import { SITE_URL } from '@/lib/site-config';

/**
 * `/llms.txt` — a plain-text, LLM-friendly index of the site following the
 * llmstxt.org convention (H1 title, blockquote summary, link sections).
 *
 * Generated at build time from `SITE_URL` so every link is absolute and
 * stays correct if the production host changes. Statically rendered, so it
 * costs nothing at request time.
 *
 * Keep the page list in sync with `SITE_PAGES` in `lib/site-config.ts`
 * whenever a new route is added.
 */

interface PageEntry {
  path: string;
  zh: string;
  en: string;
}

const PAGES: PageEntry[] = [
  {
    path: '',
    zh: '首页：temstream 是什么、核心特性与两种串流场景入口',
    en: 'Home: what temstream is, core features and entry points to both streaming setups',
  },
  {
    path: '/wan',
    zh: '广域网方案：用 Tailscale VPN 或 temstream 管理端，无需公网 IP 与端口映射',
    en: 'WAN setup: Tailscale VPN or the temstream portal, no public IP or port forwarding',
  },
  {
    path: '/download',
    zh: '广域网版下载：Sunshine Windows 服务端与 Moonlight Windows / Android 客户端',
    en: 'WAN downloads: Sunshine for Windows and Moonlight for Windows / Android',
  },
  {
    path: '/tutorial',
    zh: '广域网教程：4 步完成服务端安装、账号注册与首次串流（含 B 站视频）',
    en: 'WAN tutorial: 4 steps from installing Sunshine to the first stream',
  },
  {
    path: '/faq',
    zh: '广域网常见问题：安装顺序、登录失败、设备离线、黑屏卡顿与自检清单',
    en: 'WAN FAQ: install order, sign-in failures, offline devices, black screen and self-checks',
  },
  {
    path: '/lan',
    zh: '个人局域网方案：Sunshine + Moonlight 同子网直连，免管理端、免公网暴露',
    en: 'Personal LAN setup: Sunshine + Moonlight on the same subnet, no portal, no public exposure',
  },
  {
    path: '/lan-download',
    zh: '局域网版下载：Sunshine 与 Moonlight 安装包',
    en: 'LAN downloads: Sunshine and Moonlight installers',
  },
  {
    path: '/lan-tutorial',
    zh: '局域网教程：填 IP 与访问密码即可开始串流',
    en: 'LAN tutorial: enter the IP and PIN and start streaming',
  },
  {
    path: '/lan-faq',
    zh: '局域网常见问题：画质帧率、带宽延迟、防火墙与多用户',
    en: 'LAN FAQ: resolution, frame rate, bandwidth, latency, firewall and multi-user',
  },
  {
    path: '/enterprise-lan',
    zh: '企业局域网方案（temstream）：Web 管理端集中纳管机箱、节点与设备',
    en: 'Enterprise LAN (temstream): centralised management of chassis, nodes and devices',
  },
  {
    path: '/box',
    zh: '预装盒子：内置 Moonlight 客户端，集成 USBIP 与 Samba 的专属特性',
    en: 'Pre-loaded box: a Moonlight client with USBIP and Samba built in',
  },
  {
    path: '/box-faq',
    zh: '预装盒子常见问题：购买渠道、USBIP / Samba 能力与限制',
    en: 'Pre-loaded box FAQ: where to buy, USBIP / Samba capabilities and limits',
  },
  {
    path: '/compare',
    zh: '方案对比：Moonlight + Sunshine、Parsec、Steam Link 怎么选',
    en: 'Comparison: Moonlight + Sunshine vs Parsec vs Steam Link',
  },
  {
    path: '/performance',
    zh: '带宽、延迟与硬件要求：各分辨率码率参考与广域网上行建议',
    en: 'Bandwidth, latency and hardware requirements by resolution and network',
  },
  {
    path: '/devices',
    zh: '设备兼容：Moonlight 客户端与 Sunshine 服务端支持哪些平台',
    en: 'Device support: which platforms Moonlight clients and the Sunshine server run on',
  },
  {
    path: '/troubleshooting',
    zh: '故障排查：连不上、黑屏、卡顿、没声音与设备离线的逐项检查',
    en: 'Troubleshooting: connection failures, black screen, stutter, no audio and offline devices',
  },
  {
    path: '/about',
    zh: '关于本站：站点定位、内容维护原则、发布仓库与联系方式',
    en: 'About: what this site is, how content is verified, release repositories and contact channels',
  },
];

function renderLinks(locale: 'zh' | 'en'): string {
  return PAGES.map((page) => {
    const url = `${SITE_URL}/${locale}${page.path}`;
    const label = locale === 'zh' ? page.zh : page.en;
    return `- [${label}](${url})`;
  }).join('\n');
}

export const dynamic = 'force-static';

export function GET(): Response {
  const body = `# temstream

> temstream 是 Moonlight + Sunshine 的中文指南：开源、低延迟、自托管的游戏串流方案，覆盖广域网（WAN）、个人局域网（LAN）、企业局域网与预装盒子。

temstream is a Chinese-language guide to Moonlight + Sunshine — open-source, low-latency, self-hosted game streaming for WAN, personal LAN and enterprise LAN setups.

- 法律声明：本站与 NVIDIA、LizardByte、Moonlight 官方团队无隶属关系；Moonlight 与 Sunshine 均为开源软件（GPL）。
- 语言 / Languages: 简体中文 (zh), English (en)
- 规范链接 / Canonical: ${SITE_URL}/zh

## 核心页面（中文）

${renderLinks('zh')}

## Core pages (English)

${renderLinks('en')}

## 关键事实 / Key facts

- 局域网直连：4K HDR @ 120fps / 150 Mbps，延迟 < 30ms（千兆有线）。
- 广域网：无需公网 IP 或端口映射，可用 Tailscale VPN 或 temstream 管理端。
- 完全免费：Sunshine 与 Moonlight 为 GPL 开源软件，无广告、无订阅；站内唯一付费项是预装盒子硬件。
- 常见问题覆盖：安装顺序、账号与登录、设备离线、隧道未就绪、黑屏 / 卡顿 / 无声音、局域网画质与延迟、USBIP 与 Samba。
- 长尾指南：方案对比（Moonlight + Sunshine / Parsec / Steam Link）、带宽与硬件要求（1080p 60fps 约 20–50 Mbps，4K 高帧率最高约 150 Mbps）、设备兼容与连接建议、故障排查（以现象查第一步，覆盖连不上 / 黑屏 / 卡顿 / 没声音）。

## 索引 / Sitemap

- ${SITE_URL}/sitemap.xml
- ${SITE_URL}/robots.txt
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
