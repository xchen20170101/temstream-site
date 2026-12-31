# temstream

> 一个非官方 Moonlight + Sunshine 中文指南站点 —— 介绍开源自托管游戏串流方案，并提供 Windows / Android 客户端与 Windows 服务端的下载入口。

## ✨ 特性

- **中英双语**：`/zh/...` 与 `/en/...` 路径前缀，顶部一键切换；所有页面（含 `/box`、`/box-faq`、`/enterprise-lan`）均为双语
- **以中文为主场的 SEO**：确定性 308 前缀跳转、canonical + hreflang + x-default、每页完整 Open Graph / Twitter 卡片（含 `og:image`）、Schema.org JSON-LD（Organization / WebSite / FAQPage / HowTo / SoftwareApplication / BreadcrumbList）
- **Vercel 部署**：`middleware.ts` 负责语言前缀跳转，下载页使用 ISR（1 小时）实时解析上游 release 资产体积
- **无后端依赖**：下载链接直链 GitHub Releases 与 Gitee 镜像，真实文件体积来自上游 release 元数据（查不到就不显示，不硬编码）
- **深色霓虹主题**：纯 CSS + Tailwind，无第三方 UI 库；移动端提供汉堡导航
- **精简客户端 JS**：页面均为 React Server Components，只有 B 站播放器、复制按钮、语言切换与导航是客户端组件

## 🧱 技术栈

- [Next.js 15](https://nextjs.org/)（App Router，15.5.x 维护分支）+ React 19
- [next-intl 3](https://next-intl.dev/) —— 路由级 i18n
- TypeScript + Tailwind CSS 3
- 包管理器：pnpm（`package.json` 的 `packageManager` 字段锁定版本，仓库只保留 `pnpm-lock.yaml`）
- 部署：[Vercel](https://vercel.com/)

## 📁 目录结构

```
temstream-site/
├─ app/
│  ├─ [locale]/                  # 国际化路由（locale 由 lib/site-config.ts 统一提供）
│  │  ├─ page.tsx                # 首页
│  │  ├─ wan/page.tsx            # 广域网概览（section landing）
│  │  ├─ download/page.tsx       # 广域网下载
│  │  ├─ tutorial/page.tsx       # 广域网教程
│  │  ├─ faq/page.tsx            # 广域网常见问题
│  │  ├─ lan/page.tsx            # 个人局域网概览
│  │  ├─ lan-download/page.tsx   # 个人局域网下载
│  │  ├─ lan-tutorial/page.tsx   # 个人局域网教程
│  │  ├─ lan-faq/page.tsx        # 个人局域网常见问题
│  │  ├─ enterprise-lan/page.tsx # 企业局域网产品介绍
│  │  ├─ box/page.tsx            # 预装盒子高级特性说明
│  │  ├─ box-faq/page.tsx        # 预装盒子常见问题
│  │  ├─ compare/page.tsx        # 长尾指南：Moonlight + Sunshine / Parsec / Steam Link 对比
│  │  ├─ performance/page.tsx    # 长尾指南：带宽、延迟与硬件要求
│  │  ├─ devices/page.tsx        # 长尾指南：设备兼容与连接建议
│  │  ├─ troubleshooting/page.tsx # 长尾指南：故障排查（连不上 / 黑屏 / 卡顿 / 没声音）
│  │  ├─ about/page.tsx          # 关于本站（E-E-A-T 信任页：定位、维护原则、发布仓库与联系方式）
│  │  ├─ layout.tsx              # 语言布局（<html>/<body>、Navbar/Footer、全局 JSON-LD）
│  │  ├─ not-found.tsx           # 语言内 404（由 [...rest] 捕获未知路径后触发）
│  │  └─ error.tsx               # 语言内错误边界
│  ├─ [...rest]/                 # 兜底：locale 前缀下的未知路径 → notFound()
│  ├─ layout.tsx                 # 根布局（只渲染 children + 站点级 metadata 默认值）
│  ├─ not-found.tsx              # 根 404（无有效 locale 前缀，如 /foo-bar、/de）
│  ├─ global-error.tsx           # 全局错误边界
│  ├─ opengraph-image.tsx        # 1200×630 OG 分享图（域名取自 SITE_URL）
│  ├─ icon.tsx / apple-icon.tsx  # 站点图标
│  ├─ robots.ts / sitemap.ts / globals.css
├─ components/                   # Navbar / LocaleSwitcher / Footer / Logo / SectionContext / Breadcrumb / ContentUpdated / FaqAnswer / GuidePage / DownloadCard / CopyButton / BilibiliEmbed
├─ i18n/
│  ├─ request.ts                 # next-intl server 配置
│  ├─ routing.ts                 # 从 lib/site-config.ts 读取 locales / defaultLocale
│  └─ messages/{zh,en}.json      # 全部界面文案（含 sectionContext / need / promo 等）
├─ lib/
│  ├─ site-config.ts             # SITE_URL、SITE_LOCALES、DEFAULT_LOCALE、SITE_PAGES 等单一数据源
│  ├─ seo.ts                     # makeAlternates / makeOpenGraph / makeTwitter / 面包屑文案
│  ├─ downloads.ts               # 下载清单（fileName 为唯一键，镜像 URL 由 withTag 按 tag 生成）
│  ├─ download-sizes.ts          # 运行时解析真实文件体积（GitHub API + HEAD 兜底）
│  ├─ download-schema.ts         # 下载页 SoftwareApplication JSON-LD 构造（WAN/LAN 共用）
│  ├─ jsonld-schemas.ts          # 各类 Schema.org 载荷工厂
│  ├─ jsonld.tsx / videos.ts / i18n.ts
├─ scripts/validate-jsonld.mjs   # 校验构建产物中的 JSON-LD（CI 可用）
├─ middleware.ts                 # 自研 i18n 前缀跳转（308，保留 query，未知路径不跳转）
├─ next.config.ts / vercel.json / tailwind.config.ts / eslint.config.mjs
```

## 🚀 本地开发

```bash
pnpm install
pnpm dev        # http://localhost:3000 → 308 到 /zh
```

## 📦 构建与校验

```bash
pnpm build              # 生产构建（需可访问上游 release 以解析下载体积；失败时省略体积）
pnpm start              # 本地跑生产服务
pnpm lint               # ESLint 9（flat config，next/core-web-vitals + next/typescript）
pnpm validate:jsonld    # 校验 .next 构建产物中 17 页 × 2 语言的 JSON-LD
```

## ☁️ 部署到 Vercel

1. 把仓库 push 到 GitHub。
2. 在 [vercel.com/new](https://vercel.com/new) 导入仓库；Vercel 会自动识别 Next.js，并使用 pnpm（lockfile 为 `pnpm-lock.yaml`）。
3. 可选环境变量：
   - `NEXT_PUBLIC_SITE_URL`：站点主域名（默认 `https://www.temstream.cloud`，必须是直接返回 200 的 host）
   - `GITHUB_TOKEN`：提高 GitHub API 限额（匿名 60 次/小时，配置后 5000 次/小时），避免下载体积解析频繁回落到 HEAD 探测
   - `NEXT_PUBLIC_{GOOGLE,BAIDU,BING,YANDEX}_SITE_VERIFICATION`：搜索引擎站长验证
4. 在 Project Settings → Domains 绑定自定义域名后即可上线。

## 🛠️ 自定义下载链接

下载入口集中在 [`lib/downloads.ts`](./lib/downloads.ts)：

- 每条包含 `id`、`kind`（`client` / `server`）、中英文 `label`、`platform`、`arch`、`version`、`fileName`、中英文 `packageLabel`
- 镜像 URL（`urlZh` / `urlEn`）与 `releasesUrlZh` / `releasesUrlEn` 由 `withTag(items, tag)` 按 `WAN_TAG` / `LAN_TAG` 生成，不需要逐条手写
- 文件体积不在此声明：`lib/download-sizes.ts` 会按 `fileName` 从上游 release 读取真实字节数，失败则省略

## 🌐 i18n

- 新增语言：只需在 `lib/site-config.ts` 的 `SITE_LOCALES` 中追加，并在 `i18n/messages/` 下提供对应 JSON；路由、middleware、sitemap 与 JSON-LD 类型会自动跟随
- 界面文案统一放在 `i18n/messages/<locale>.json`；`t.raw(...)` 的读取统一经过 `lib/i18n.ts` 的 `rawList` / `rawObject` 做运行时结构校验
- 服务端组件用 `getTranslations`；客户端组件（Navbar）通过 `NextIntlClientProvider` 只接收 `nav` 命名空间

## ⚖️ License & 免责声明

本站代码以 MIT 发布。
Moonlight 与 Sunshine 是 LizardByte / Moonlight 社区的开源项目，遵循各自的 GPLv3 协议。
本站与 NVIDIA、LizardByte、Moonlight 官方团队无任何隶属关系；所有商标归各自所有者所有。

---

Built with ❤️ for the Chinese-speaking Moonlight / Sunshine community.
