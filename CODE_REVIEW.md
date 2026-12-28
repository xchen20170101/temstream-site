# temstream-site 代码评审报告

- 评审日期：2026-12-28
- 评审范围：`app/`、`components/`、`lib/`、`i18n/`、`middleware.ts`、`scripts/`、配置文件与 README（42 个源文件）
- 验证手段：`npx tsc --noEmit`（通过）、`npx next build`（通过，24 个路由全部静态预渲染）、`next start` 起生产服务后用 curl 实测路由/状态码/head 标签、Tailwind CLI 复现类名生成

## 一、总体评价

这是一个**基础功扎实、但工程化欠账明显**的站点。

做得好的地方：路由与 SEO 的基本盘很稳（308 确定性跳转、未知路径不跳转直接 404、canonical + hreflang + x-default 完整、JSON-LD 统一序列化并做了 `</script>` 转义）；组件边界克制（全站只有 3 个客户端组件，页面都是 RSC，B 站播放器点击后才注入 iframe）；下载体积不硬编码，改为读上游 release 元数据、查不到就不显示（实测 79.3 / 55.5 / 46.6 MB 正确）。

主要问题集中在四类：**依赖与安全版本失控**、**社交分享元数据全站缺失**、**移动端无导航**、**中文 404 页显示英文**。另有大量注释/文档与实现脱节，以及 i18n 双轨制带来的维护成本。

| 维度 | 评价 |
| --- | --- |
| 功能正确性 | 良好，主流程无阻断缺陷 |
| SEO / 分享 | 路由与结构化数据优秀，但 og:image 全站缺失 |
| 安全 | 依赖版本落后于两批官方安全修复（详见 P0-1） |
| 性能 | 静态预渲染 + ISR 合理，但每页 HTML 内嵌全量 i18n 词条 |
| 可维护性 | 一般：重复代码、注释失真、双轨 i18n、无 lint/测试 |
| 文档 | README 与实现严重脱节 |

---

## 二、P0 — 建议尽快修复

### P0-1 依赖版本四份不一致，且落后于两批官方安全修复

现状（四份数据源互相矛盾）：

| 来源 | next 版本 |
| --- | --- |
| `package.json` | `15.0.7`（精确锁定） |
| `package-lock.json` | 根依赖写 `^15.0.3`，实际解析到 `15.5.24` |
| `pnpm-lock.yaml` | `15.0.7` |
| `node_modules`（pnpm 装） | `15.3.2` |

后果：

1. `npm ci` 直接失败（lockfile 与 package.json 不匹配）；`npm ls` 报 `next@15.3.2 invalid: "15.0.7"`。
2. 本地跑 15.3.2、Vercel 按 lockfile 装 15.0.7，**本地与线上行为不一致**。
3. 安全：Next.js 在 2026-05（建议升到 15.5.18）与 2026-10（建议升到 **15.5.28**）各发布过一批安全修复，其中包含 RSC 远程代码执行（CVE-2026-126187，CVSS 9.5）与 Image Optimization API RCE（CVE-2026-96889）。无论按哪份 lockfile，线上版本都**未包含这些补丁**。

建议：

- 统一到 `next@^15.5.28`（或更高），同步升级 `react` / `react-dom`（见 P1-4）。
- 只保留一份 lockfile。`node_modules` 是 pnpm 装的，删掉 `package-lock.json`，并在 `package.json` 加 `"packageManager": "pnpm@<版本>"`，让 Vercel 与本地用同一套解析结果。
- 现有缓解项：`next.config.ts` 的 `images: { unoptimized: true }` 关闭了图片优化接口，降低了 CVE-2026-96889 的暴露面，升级前不要移除。

### P0-2 全站没有 og:image / twitter:image / og:site_name

实测 6 个页面（`/zh`、`/en`、`/zh/wan`、`/zh/box`、`/zh/faq`、`/zh/tutorial`）**均无** `og:image`、`twitter:image`、`og:site_name`，只有 title/description/url/locale/type。

原因：`app/layout.tsx` 里定义了站点级 `openGraph`（含 `images`、`siteName`）与 `twitter.images`，但每个页面的 `generateMetadata` 都自己返回了完整的 `openGraph` / `twitter` 对象。Next.js 对这两个字段是**整体替换而非深合并**，根布局的 `images` / `siteName` 被整体丢弃。

后果：

- 微信 / 微博 / Twitter / Discord 分享链接时**没有预览图**。
- `app/opengraph-image.tsx`（133 行）生成的图片**没有任何页面引用**，属于死资源。

建议（二选一）：

- 在每个页面的 `openGraph` / `twitter` 里补 `images: ['/opengraph-image']`（抽成 `lib/seo.ts` 的一个 `makeOpenGraph()` 辅助函数，避免 12 处重复）；
- 或删掉页面级的 `openGraph`/`twitter` 覆盖，只保留 `title` / `description`，让根布局的默认值生效。

### P0-3 OG 图片上印错了域名

`app/opengraph-image.tsx:126` 右下角写死 `temstream.app`，而站点真实域名是 `www.temstream.cloud`（`lib/site-config.ts:32`）。分享出去的卡片会指向一个不属于本站的域名。

建议：改为从 `SITE_URL` 读取（去掉协议与 `www.`），或直接写 `temstream.cloud`。

### P0-4 移动端完全没有导航

`components/Navbar.tsx:62` 的导航是 `hidden items-stretch gap-1 md:flex`，在 `< md` 断点下整条导航消失，移动端只剩 logo 和语言切换器。

后果：手机用户无法从导航进入 `/wan`、`/lan`、`/enterprise-lan`、`/box`，只能依赖首页按钮或外链。中文站移动端占比通常很高，这是明显的转化与收录路径缺口。

建议：补一个汉堡菜单（客户端组件，`<details>` 或受控 state 均可），或在移动端把四个入口以次级导航形式常驻。

---

## 三、P1 — 建议本迭代内修复

### P1-1 `app/[locale]/not-found.tsx` 是死代码，中文 404 显示英文

实测结果：

| URL | 状态码 | 实际渲染 |
| --- | --- | --- |
| `/zh/nope` | 404 | 根 `app/not-found.tsx`（英文 "Page not found / Back to home"） |
| `/de` | 404 | 同上 |
| `/de/wan` | 404 | 同上 |
| `/foo-bar` | 404 | 同上 |

原因：Next.js 的 segment 级 `not-found.tsx` 只捕获**该 segment 内页面**抛出的 `notFound()`。本项目 `[locale]` 下所有页面都存在、没有任何页面抛 `notFound()`；而 `app/[locale]/layout.tsx:22` 里对非法 locale 调的 `notFound()` 会冒泡到根边界。因此 `app/[locale]/not-found.tsx`（55 行，含 next-intl 双语）**永远不会被渲染**。

附带问题：404 页面没有 Navbar / Footer，`<html>` 由 Next 的错误壳（`id="__next_error__"`）生成，**没有 `lang` 属性**。

建议：删除 `app/[locale]/not-found.tsx`（避免误以为它在生效），把双语 404 文案下沉到根 `app/not-found.tsx`；若必须按 locale 出中文 404，可在 middleware 里对未知路径直接返回 404 响应，或把 `notFound()` 下沉到具体页面而非 layout。

### P1-2 Tailwind 透明度写法无效，「购买步骤」区块背景没生效

`app/[locale]/box/page.tsx:313` 用了 `bg-gradient-to-r from-neon-amber/8 via-neon-amber/3 to-transparent`。`/8` 和 `/3` 不在 Tailwind 3 默认 opacity 刻度内，用 Tailwind CLI 复现确认**这两条类名不生成任何 CSS**（`/15` 与 `/[0.08]` 正常）。

后果：盒子页「购买步骤」区块的琥珀色渐变背景完全没渲染。

建议：改为 `from-neon-amber/[0.08] via-neon-amber/[0.03]`，或用刻度内的 `/10`、`/5`。同文件其它位置（如 `bg-neon-amber/[0.04]`）写法是对的，注意保持一致。

### P1-3 全量 i18n 词条被打进每个页面的 HTML

`app/[locale]/layout.tsx:50` 的 `NextIntlClientProvider` 直接传了 `getMessages()` 全量词条（`zh.json` 52.8 kB）。实测 `/zh/wan`（86 kB HTML）的 RSC payload 里包含 `boxFaq`、`enterpriseLan`、`lanFaq` 等与本页无关的命名空间。

后果：每个页面多传几十 KB 无用数据，移动端首屏与爬虫抓取成本都被抬高。

建议：只把客户端组件（Navbar / Footer / LocaleSwitcher）需要的命名空间传给 Provider，例如 `messages={{ nav: messages.nav, footer: messages.footer }}`；服务端组件继续用 `getTranslations`。

### P1-4 React 18.3.1 + Next 15 App Router 属于非推荐组合

`package.json` 锁 `react@^18.3.1`，而 Next 15 的 App Router 面向 React 19（peer 里允许 `^18.2.0` 是为了兼容 Pages Router）。当前能构建、能运行，但这是官方不推荐的组合，升级 Next（尤其升到 15.5.x / 16.x）时大概率需要一并升 React 19，建议在升级依赖时一起处理并回归测试。

### P1-5 首页 `container-x` 嵌套导致双重内边距

`app/[locale]/page.tsx` 中，外层 `container-x relative pb-20 pt-16 sm:pt-24`（:481）内部又嵌了三个 `container-x`：

- 场景卡片区 `:496` `container-x py-16 sm:py-20`
- 预装盒子横幅 `:233` `container-x mt-10`
- 企业局域网横幅 `:300` `container-x mt-6`

`container-x` = `mx-auto w-full max-w-6xl px-5 sm:px-8`（`app/globals.css:26`），嵌套后内层多出一份水平内边距，导致这三块比 hero 文本和指标行窄 40–64px，视觉上不对齐。

建议：内层去掉 `container-x`，只保留 `py-*` / `mt-*`。

---

## 四、P2 — 工程化与代码质量

### 工程化

1. **`scripts/validate-jsonld.mjs` 实际不可用**
   - `:19` 硬编码 `const ROOT = 'd:\\self_project\\temstream-site'`，换机器或 CI 直接失效，应改用 `process.cwd()` 或 `import.meta.url`。
   - `:51` `return readFileSync(p, 'utf8').length > 0 || true;` 里的 `|| true` 让长度判断完全失效。
   - `:22-31` 的 `PAGES` 列表漏了首页、`box`、`box-faq`、`enterprise-lan`——这些页面现在都输出 JSON-LD，却没有纳入校验。

2. **`npm run lint` 跑不起来**：没有 `eslint` 依赖，也没有任何 ESLint 配置文件（`next lint` 会交互式提示安装，CI 下直接失败）。同时项目**没有任何测试、没有 CI 配置**。

3. **仓库提交了不该提交的文件**：`devserver.log`、`devserver.err.log`、`.workbuddy/memory/*.md`（5 个）均已被 git 跟踪，`.gitignore` 未覆盖。建议 `git rm --cached` 并补进 `.gitignore`。

4. **README 与实现严重脱节**：仍写 `next export` 静态导出（现在有 middleware + ISR）、写 `app/page.tsx` 根重定向（不存在）、目录树里 `download/tutorial/faq` 重复列了两遍、没有 `box` / `box-faq` / `enterprise-lan`、说下载项字段是 `url`（实际 `urlZh` / `urlEn`）、说直链 Google Play（没有）、说 middleware 是 next-intl 的（实际是自研）。

### 代码质量

5. **注释与代码不一致（会误导后续维护）**
   - `lib/site-config.ts:105-114`：`ZH_ONLY_PAGES` 注释说 `/box`、`/box-faq` 是 zh-only，实际数组为空且两页已双语。
   - `app/sitemap.ts:9-10`：注释说「9 paths × 2 locales = 18 URLs」，实际 12 × 2 = 24。
   - `lib/site-config.ts:62`：说生成了 `/favicon-32x32`，不存在。
   - `lib/jsonld-schemas.ts:180-183`：说 `SoftwareApplication` 的 `@id` 能让爬虫跨 WAN/LAN 下载页合并同一应用，但 `@id` 里带了 `pageUrl`，两页 `@id` 不同，实际合并不了。
   - `lib/seo.ts:89-93`、`components/SectionContext.tsx:33-35`：仍在说 box 是 zh-only。
   - `next.config.ts`、`app/layout.tsx:7-15`：仍在讲静态导出。
   - `app/sitemap.ts:17-19`：注释说「更新下面这个日期」，实现却是 `new Date()`。

6. **i18n 双轨制**：22 处 `locale === 'zh' ? ... : ...` 硬编码在页面/组件里（首页 features、两个 promo banner、`wan` / `lan` 的「你需要准备什么」、企业页尾部链接、下载页 `mirrorHint`），绕过了 next-intl 词条文件；另有 17 处 `t.raw(...) as X` 手工类型断言，词条结构变更只会在运行时炸。建议把硬编码文案收进 `i18n/messages/*.json`，并给 `t.raw` 加一个轻量运行时校验（或用类型生成保证结构）。

7. **重复代码**
   - `lib/downloads.ts:60-189`：`downloads` 与 `downloadsLan` 除 tag 外完全相同，可抽 `withTag(items, tag)`。
   - `app/[locale]/download/page.tsx:20-39` 与 `lan-download/page.tsx:17-36`：`OS_BY_DOWNLOAD_ID` + `buildAppSchemas` 完全重复。
   - `faq` / `lan-faq`、`tutorial` / `lan-tutorial` 两组页面结构几乎一致，可抽共享组件。

8. **死代码**：`lib/seo.ts:60` `localeUrlPairs`（无引用）、`lib/downloads.ts:191` `getDownload`（无引用）、`lib/site-config.ts:76` `SITE_LOCALES` 与 `:116` `ZhOnlyPath`（无外部引用）、`lib/seo.ts:34` `const normalised = path === '' ? '' : path`（恒等操作）。

9. **locale 列表有 4 份拷贝**：`i18n/routing.ts`、`lib/site-config.ts`（`SITE_LOCALES`）、`middleware.ts:24`（`LOCALES`）、`lib/jsonld-schemas.ts`（`Locale`）。新增语言时 middleware 不会自动生效（`/ja/...` 会被判为未知路径直接 404），建议 middleware 从 `lib/site-config.ts` 引入。

10. **前缀判断不是按路径段**：`components/LocaleSwitcher.tsx:12` 用 `pathname.startsWith('/' + locale)`、`components/Navbar.tsx:53` 用 `pathname.replace('/' + locale, '')`。当前 middleware 保证了所有 URL 都带 locale 前缀，所以没暴露问题；但一旦出现无前缀路径（如 `/enterprise-lan`），会被误判成英文。属于隐患，建议改成按段匹配。

11. **无障碍**：`components/Navbar.tsx:62` 的 `<nav role="tablist">` + `:175` 的 `<Link role="tab" aria-selected>`——`tab` 角色用于 tablist/tabpanel 组件（按钮），用在导航链接上会让屏幕阅读器读错语义且不符合键盘交互预期；建议去掉 `role`，保留已有的 `aria-current="page"`。`:58` logo 链接的 `aria-label="temstream home"` 写死英文，应本地化。

12. **`app/robots.ts:23` 屏蔽了 `/_next/`**：Googlebot 需要抓取 `/_next/static` 下的 JS/CSS 才能正确渲染页面，屏蔽后可能影响渲染与索引评估，通常只屏蔽 `/api/` 即可。

13. **sitemap 的 `lastModified` 恒为构建时间**：`app/sitemap.ts:21` 的 `LAST_MODIFIED = new Date()` 是模块级常量，在 Vercel 上等于构建时刻——每次部署都会把所有 24 个 URL 的 lastmod 改成部署时间，Google 会逐渐不再信任 lastmod。建议改为按页面内容维护固定日期，或用 git 时间戳。

14. **缺少错误边界**：没有 `app/[locale]/error.tsx` / `app/global-error.tsx`，服务端组件抛错时是 Next 默认英文错误页。

15. **`components/Footer.tsx` 不必要地标记为客户端组件**：它只用 `useTranslations`，可改为服务端组件（`getTranslations`）以减少一点客户端 JS；`:18` 的 `new Date().getFullYear()` 放在客户端组件里，跨年瞬间会有 hydration 不一致风险。

16. **`lib/download-sizes.ts` 的兜底探测有瑕疵**：`:126-133` 的 HEAD 兜底没有按 `fileName` 去重（同名资源会重复探测）；兜底用 `cache: 'no-store'` + 4s 超时，而 GitHub API 未配置 `GITHUB_TOKEN`（匿名 60 次/小时、Vercel 共享出口 IP 极易限流），限流时 ISR 重新生成页面的那一次渲染可能被拖到约 4 秒。建议在 Vercel 配置 `GITHUB_TOKEN`。

17. **`vercel.json` 安全头偏少**：只有 `X-Content-Type-Options` 与 `Referrer-Policy`，缺 CSP、HSTS、`X-Frame-Options`（若不需要被 iframe 嵌入）。

18. **根路径 308 丢 query**：`middleware.ts:60` 对 `/` 跳转时执行 `url.search = ''`，会丢掉 `utm_*` 等投放参数；而 `KNOWN_PATHS` 分支保留 query（实测 `/download?utm_source=x` 正常保留），两处行为不一致，建议统一保留。

---

## 五、建议的修复顺序

1. **依赖统一与安全升级**（P0-1）：升 `next` 到 ≥ 15.5.28，删掉 `package-lock.json`，加 `packageManager`，回归测试。
2. **补 og:image / 修 OG 域名**（P0-2、P0-3）：抽 `makeOpenGraph()` 统一生成，12 个页面一次改完。
3. **移动端导航**（P0-4）。
4. **404 页面**（P1-1）：删死代码，中文 404 出中文。
5. **Tailwind 无效类名**（P1-2）、**首页容器嵌套**（P1-5）：小改动、见效快。
6. **i18n payload 瘦身**（P1-3）。
7. 清理仓库里的日志/记忆文件，修 `validate-jsonld.mjs`，接入 ESLint + 基础 CI（`tsc` + `build` + `validate:jsonld`）。
8. 把硬编码双语文案迁进词条文件，抽掉 `downloads` / `buildAppSchemas` 的重复，删除死代码，校正失真注释与 README。

---

## 附录：验证记录

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | 通过，无错误 |
| 生产构建 | `npx next build` | 通过；24 个路由全部 SSG 预渲染，`/download` 与 `/lan-download` 为 1h ISR |
| 路由行为 | `next start` + curl | `/` → 308 `/zh`；`/download` → 308 `/zh/download`（保留 query）；`/zh/wan/` → 308 `/zh/wan`；`/foo-bar`、`/zh/nope`、`/de` → 404 且无重定向 |
| 404 渲染 | curl 页面内容 | 四种 404 全部渲染根 `app/not-found.tsx`（英文），`app/[locale]/not-found.tsx` 未生效 |
| 分享元数据 | curl 6 个页面 head | 均无 `og:image` / `twitter:image` / `og:site_name` |
| 404 页 head | curl `/foo-bar` | `<html id="__next_error__">`，无 `lang` 属性，无 Navbar / Footer |
| 下载体积 | curl `/zh/download` | 正确显示 79.3 MB / 55.5 MB / 46.6 MB |
| sitemap | curl `/sitemap.xml` | 24 个 URL，覆盖 12 路径 × 2 语言 |
| Tailwind 类名 | Tailwind CLI 最小复现 | `/8`、`/3` 不生成 CSS；`/15`、`/[0.08]` 正常 |
| HTML 体积 | curl | `/zh` 119.9 kB、`/zh/wan` 86.6 kB、`/zh/faq` 131.4 kB，payload 内含无关 i18n 命名空间 |
| 词条对齐 | 脚本比对 zh/en | zh 239 键 / en 237 键，仅 `tutorial.videoPlay`、`tutorial.videoOpenOnBilibili` 为 zh 独有（视频仅中文页渲染，属预期） |
| 密钥扫描 | grep 常见凭据模式 | 未发现硬编码密钥 |

> 说明：评审过程中执行了 `npx next build`，会覆盖本地 `.next/` 目录（该目录已被 `.gitignore` 忽略，不影响仓库内容）。

### 安全信息参考来源

- [Security Update: Next.js and React vulnerabilities (October 2026) — Netlify](https://www.netlify.com/changelog/2026-10-14-nextjs-react-security-vulnerabilities/)（三个漏洞，修复版本 15.5.28 / 16.4.1）
- [Security Update: Multiple vulnerabilities in Next.js and React (May 2026) — Netlify](https://www.netlify.com/changelog/2026-05-08-react-nextjs-security-vulnerabilities/)（建议升级到 15.5.18 / 16.2.6）
- [CVE-2026-126187：React Server Components RCE 说明](https://www.google.com/goto?url=CAESbAHEIkXXdg27YllgEjVBytZgzYVHtDV3IdCDcnqbOxaXEmmWU4QOjwF3BsqSqwmrUElB8ImLooK1hYtsWBou-4KoyEKkk38RhCbpYpJORe3RdQYlNr8pk1pE021h6tJn1rfbi_5ETqS4n37e9w&gsessionid=UTZFhHzsSnOeTxkelTqd6Qp5Py7UiLjhNrdlcRnB7AXoYELOzS5vRw)（影响 react-server-dom-* 19.0.0–19.0.8 等；Next.js 用户应升至 16.4.1+）
- [React Server Components 存在严重漏洞，攻击者无需认证可远程执行代码 — FreeBuf](https://www.freebuf.com/articles/others-articles/511424.html)
- [Next.js Out-of-Band Patch: Critical RCE in use cache and librsvg — CSA](https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/10/CSA_research_note_nextjs_use_cache_librsvg_rce_20261016-csa-styled.pdf)（含 Image Optimization API RCE，CVE-2026-96889）
