# temstream 站点 SEO / GEO / AEO 分析报告

- **分析日期**：2026-12-29
- **修订日期**：2026-12-29（按实施结果同步标注，原文与分析结论保留）
- **分析范围**：`D:\self_project\temstream-site` 全量源码 + 线上站点 `https://www.temstream.cloud` 实测抓取
- **验证方式**：源码通读 + 线上 HTTP 抓取（robots.txt / sitemap.xml / 各页 `<head>` / 标题层级 / JSON-LD / 状态码）
- **性质**：分析时点为只读核查、未改动代码；后续修复与线上复测见各条引用块及文末「六、处理结果」
- **最新复测**：2026-12-29 线上 32 URL 全量抓取 + 本地 `pnpm validate:jsonld`，当前结论与新发现见「八、当前状态复测」

> **标注约定**：每条标题下的引用块给出处理状态——✅ 已处理 / ◐ 部分处理 / 未处理（保留说明）；分析原文中与源码不符之处以 **⚠ 修订** 注明，不直接改写原句。

---

## 一、总体判断

| 维度 | 评分 | 一句话结论 |
| --- | --- | --- |
| **SEO**（技术面） | 8.5 / 10 | 路由、canonical、hreflang、sitemap、JSON-LD 的工程完成度高于同规模站点 |
| **SEO**（内容面） | 4 / 10 | 全站仅 24 个 URL，内容以营销卡片为主，长尾关键词几乎零覆盖 |
| **GEO**（生成式引擎） | 2 / 10 | 基本是空白：无 llms.txt、无 AI 爬虫策略、实体信息薄、内容形态不可引用 |
| **AEO**（答案引擎） | 5 / 10 | schema 骨架齐备，但答案文本质量与问题覆盖度撑不起来 |

> ⚠ 上表为**分析时点（修复前）**评分，保留原样不改；修复后的状态见文末第六节（内容面与 GEO 两项变化最大，未重新打分）。

---

## 二、SEO

### 2.1 已经做对的（不必再动）

- **全站静态预渲染**：线上 `/zh` 返回 `X-Nextjs-Prerender: 1`、约 74 KB HTML，24 个 URL 全部返回 200，Core Web Vitals 风险极低。
- **重定向链干净**：`/` → 308 → `/zh`（确定性常量，不看 `Accept-Language`）；未知路径直接 404 不跳转。实测 `/zh/nope` = 404，无「重定向 + 404」双跳。
- **canonical + hreflang + x-default 三件套完整**：线上验证 `canonical=https://www.temstream.cloud/zh`，`hrefLang="zh" / "en" / "x-default"` 全部指向返回 200 的 `www` 域名。`lib/site-config.ts:30` 的注释说明 apex 308 的坑已经踩过并修好。
- **sitemap 24 URL 带 per-locale alternates**，`lastmod` 使用固定日期而非构建时间（`app/sitemap.ts:21`），避开了「每次部署 lastmod 都变」的信任损耗。
- **robots.txt 显式列出百度 / 搜狗 / 360 / 神马**，带 `Host` 与 `Sitemap` 指令。
- **JSON-LD 工程化**：统一走 `lib/jsonld.tsx`（`</script>` 转义防注入）、有 `pnpm validate:jsonld` 校验 84 个载荷、**刻意不写假 `aggregateRating`**（`lib/jsonld-schemas.ts:160` 的注释体现了对 Google 人工处罚的正确认知）。
- **B 站播放器点击后才注入 iframe**（`components/BilibiliEmbed.tsx`），没有第三方脚本拖慢首屏。

> ⚠ 数据时点：本节数字为分析时点快照（24 个 URL、84 个 JSON-LD 载荷、12 路径 × 2 语言）。修复后（2026-12-29 线上复测）为 **30 个 URL、114 个载荷、15 路径 × 2 语言**，其余结论不变。
>
> ⚠ 修订（行号）：本节「`lib/site-config.ts:30` 的注释」——`:30` 是 `SITE_URL` 定义，apex 308 的说明注释实际在 `lib/site-config.ts:9-21`；「`lib/jsonld-schemas.ts:160` 的注释」实际在 `lib/jsonld-schemas.ts:164`（同文件 `:12-14` 另有同主题注释）。

### 2.2 问题（按影响排序）

> 处理状态总览（2026-12-29）：1 ◐、2 ✅、3 ✅、4 ✅、5 ✅、6 ◐、7 未处理（可选，非缺陷）、8 保留（P3 可选项）。逐条说明见下。

#### 1. 内容体量是最大天花板

> ◐ 部分处理（2026-12-29）：新增 3 个双语长尾指南页 `/compare`、`/performance`、`/devices`（共 6 个 URL，各含结论直答段、h2 分节、表格、5–6 条 FAQ 与内链），全站扩到 30 个 URL。**「故障排查专题」尚未做**，长尾方向仍缺「Sunshine 黑屏怎么办」这类页面。
>
> ⚠ 修订（原句「`/zh/wan` 只有一张卡片 + 三条要点」）：分析时点 `/zh/wan` 实际有 **3 张卡片**（`app/[locale]/wan/page.tsx:123` 的 `cards`，3 列网格），另有「你需要准备什么」要点列表；卡片仍缺 h2（见下条）。「内容偏薄」的结论不变，但卡片数描述不准确。

全站 12 个页面 × 2 语言 = 24 URL。教程页 4 步、正文约 300 字；`/zh/wan` 只有一张卡片 + 三条要点。核心词根只有「Moonlight / Sunshine / 串流」，没有承接长尾搜索的落地页：

- 「Sunshine 黑屏怎么办」
- 「串流需要多少带宽」
- 「Moonlight 支持哪些设备」
- 「Sunshine vs Parsec / Steam Link」

技术面再完美，也只能把这一个词根排上去。

#### 2. 标题层级断层

> ✅ 已处理（2026-12-29）：`wan`/`lan` 卡片标题 h3 → h2、「你需要准备什么」`<p>` → `<h2>`；`tutorial`/`lan-tutorial` 步骤标题 h3 → h2；`box` 的 `FeatureCard` 与 CTA h3 → h2。线上复测 30 个 URL 每页 h1 唯一、标题为 h1 → h2，无跳级。
>
> ⚠ 修订（`/zh/box` 行）：分析时点 `box` **并非完全没有 h2**——`app/[locale]/box/page.tsx:191` 有一个「对比」区的 h2，只是排在两个 h3 卖点卡之后，实际层级是 `h1 → h3 → h2`（顺序错乱），不是「h1 → h3 断层」。修复时一并重排为 h1 → h2。

线上实测结果：

| 页面 | 实际层级 | 问题 |
| --- | --- | --- |
| `/zh/wan`、`/zh/lan` | h1 → h3 | 缺 h2；「你需要准备什么」用 `<p>` 渲染（`app/[locale]/wan/page.tsx:195`） |
| `/zh/tutorial`、`/zh/lan-tutorial` | h1 → h3 | 4 个步骤标题是 h3 |
| `/zh/box` | h1 → h3 | 两个核心卖点 USBIP / Samba 是 h3（`app/[locale]/box/page.tsx:63`） |

搜索引擎与 LLM 抽取文档大纲时，会把页面的主体内容判成次级节点。

#### 3. FAQ 答案里残留 Markdown `**`（P0）

> ✅ 已处理（2026-12-29）：`zh.json`/`en.json` 中 FAQ 答案的 `**` 全部清掉（`zh.json` 中改用「」，`en.json` 中直接去掉加粗符号、保留文字）；六条 FAQ 页统一改用 `components/FaqAnswer.tsx` 渲染（首段加粗直答、其余 `pre-line`）。线上复测 6 个 FAQ/指南页可见 `**` 为 0，`FAQPage.acceptedAnswer.text` 同步干净。
>
> ⚠ 修订（原文「线上抓取确认页面上出现了 16 个 `**` 字面量」）：分析时点中文站实际可见 **4 处加粗标记**——`/zh/faq` 2 处（`zh.json:312`、`:316`）+ `/zh/box-faq` 2 处（`zh.json:573`、`:577`）；英文站 3 处（`/en/faq` 2 处 + `/en/box-faq` 1 处）。且不只 `/faq` 一页，原文行号 `zh.json:312` 与 `faq/page.tsx:91` 引用准确。数量表述「16 个」偏大，问题定性（用户可见 + 进 schema）成立。

`i18n/messages/zh.json:312` 的答案包含 `**管理端**`，而 `app/[locale]/faq/page.tsx:91` 使用 `whitespace-pre-line` 原样渲染 —— 线上抓取确认页面上出现了 16 个 `**` 字面量。同一段文本还进入了 `FAQPage` 的 `acceptedAnswer.text`。

**这是目前唯一一处用户和答案引擎都会直接看到的硬伤。**

#### 4. 面包屑只有 schema，没有可见 UI

> ✅ 已处理（2026-12-29）：新增 `components/Breadcrumb.tsx`（服务端 `<nav aria-label>` + `<ol>`，末项 `aria-current="page"`），14 个非首页页面（28 个 URL）全部渲染可见面包屑；可见面包屑与 `BreadcrumbList` schema 共用 `lib/seo.ts` 的 `buildBreadcrumbItems()`。`lib/seo.ts` 中「可见 UI 尚未渲染」的注释已更新。原文 `lib/seo.ts:127` 引用准确（该注释当时位于 126–128 行）。

`lib/seo.ts:127` 的注释自认「可见 UI 尚未渲染面包屑」。Google 建议 breadcrumb 结构化数据与页面可见面包屑保持一致；当前等于只给机器看、用户看不到，且结构化数据缺少对应的可见文本支撑。

#### 5. 页脚零链接

> ✅ 已处理（2026-12-29）：`components/Footer.tsx` 改为服务端组件，新增「广域网 / 个人局域网 / 指南 / 更多」4 组共 12 条内链（中英各 12 条），覆盖下载、教程、FAQ 与 3 个指南页；`Footer.tsx` 只在 `lg` 以上并排、4 列栅格。主导航仍为 5 个入口未改（`components/Navbar.tsx:35` 引用准确），下载 / 教程 / FAQ 通过页脚与首页卡片到达。

`components/Footer.tsx` 只有 logo + 免责声明 + 版权，全站唯一的全局链接区没有任何内链。同时下载 / 教程 / FAQ 三类页面不在主导航（`components/Navbar.tsx:35` 只有 5 个入口），只能靠首页卡片与 `SectionContext` 到达，内链权重分配偏弱。

#### 6. E-E-A-T 要素缺失

> ◐ 部分处理（2026-12-29）：
> - ✅ 可见内容更新时间：新增 `components/ContentUpdated.tsx`，8 个内容页（faq、lan-faq、box-faq、tutorial、lan-tutorial、compare、performance、devices，共 16 个 URL）显示「最后更新：2026-12-29」。
> - ✅ `Organization.sameAs`：补齐 GitHub / Gitee 两个仓库（`lib/site-config.ts` 的 `SITE_SAME_AS`），线上 `sameAs` 长度为 2；`lib/jsonld-schemas.ts` 里「暂不写 sameAs」的注释已同步更新。
> - ✅ `dateModified`：`FAQPage`（3 个 FAQ 页 + 3 个指南页）与 `HowTo`（2 个教程页）均带 `dateModified: 2026-12-29`；`datePublished` 由新增的 `Article`（3 个指南页）携带。
> - ✗ 仍缺：「关于」「联系我们」页面未建；作者署名仍为组织（`Article.author` 指向 `temstream` Organization），未做真人署名。

- 无「关于」「联系我们」页面
- 无作者署名
- 无可见的内容更新时间
- `Organization` 没有 `sameAs`（明明有 GitHub / Gitee 仓库）
- 全站 JSON-LD 没有任何 `datePublished` / `dateModified`

考虑到下载页直接引导用户安装第三方 exe，信任信号缺失的负面影响被放大。

#### 7. 商业外链缺 `rel="sponsored"`

> 未处理（可选，待定性）。**⚠ 修订**：`app/[locale]/box/page.tsx:262` 指向 `item.taobao.com` 自家店铺商品页，企业页的 `ENTERPRISE_CONTACT_URL`（`mnpcc.cn`）为合作方官网；两者都不是付费广告或联盟推广链接（无佣金、非投放），Google 的 `sponsored` 主要针对**付费或推广性质**的链接，对自有资产与自然合作外链非强制。当前保留 `rel="noopener noreferrer"` 不构成缺陷；若后续出现返佣或付费投放，再补 `rel="sponsored"`。原文行号 `box/page.tsx:262` 引用准确。

`app/[locale]/box/page.tsx:262` 的淘宝购买链接（URL 带 spm 追踪参数）只有 `rel="noopener noreferrer"`，Google 对付费 / 推广链接要求 `sponsored`。企业页的 `ENTERPRISE_CONTACT_URL` 同理。

#### 8. 其他细节

> 处理状态：除「英文直译」外均**保留未做**（属 P3 可选项，见第六节待办）。
> - sitemap 统一 `lastmod`：保留统一 `CONTENT_UPDATED`（现为 `2026-12-29`），未按页面区分（D3 未做）。
> - `/zh/box` 无 `Product`/`Offer`：未做（D1）。无价格与 SKU 时 `Offer` 缺 `price` 会触发富媒体告警，建议补齐价格 / 渠道后再加。
> - 无 `VideoObject`：未做（D2）。
> - `og:image` 全站共用一张：保留。另：3 个新长尾页 `og:type` 仍为 `website`（页内已有 `Article` schema），可后续改为 `article`。
> - hreflang 用 `zh`：保留 `zh`/`en`/`x-default`，未改 `zh-Hans`（D5）。
> - 英文站直译：C6 三个新页的英文为独立成文（非逐句直译），其余页面仍为直译。

- sitemap 24 个 URL 共用同一个 `lastmod`（`app/sitemap.ts:21`），未按页面实际更新时间区分
- `/zh/box` 是电商落地页却无 `Product` / `Offer` schema（无价格、无 SKU、无库存）
- B 站教程无 `VideoObject` schema，且 iframe 点击后才注入，搜索引擎抓不到视频实体
- `og:image` 全站共用一张图，社交分享无差异化
- hreflang 使用 `zh` 而非 `zh-Hans` / `zh-CN`
- 英文站是中文站直译，未做独立英文关键词布局

---

## 三、GEO（生成式引擎优化）

**现状：接近空白。**

> 处理状态（2026-12-29）：1 ✅、2 ✅、3 ◐、4 ◐、5 ✅、6 ◐ —— 逐条说明见下。

1. **`/llms.txt` 不存在**（线上实测 404）。没有任何面向 LLM 的站点摘要或内容索引。
   > ✅ 已处理：新增 `app/llms.txt/route.ts`（`text/plain`），含站点摘要、15 页 × 2 语言共 30 条链接、关键事实与 sitemap/robots 指向；线上复测 200、30 条链接均唯一。
2. **robots.txt 没有 AI 爬虫策略**。GPTBot / OAI-SearchBot / ClaudeBot / PerplexityBot / Google-Extended / Applebot-Extended 全部靠 `User-Agent: *` 隐式放行。好处是能被抓；坏处是没有意图表达，且一旦 Vercel / 平台层调整 AI 爬虫默认策略就没有缓冲余地。
   > ✅ 已处理：`app/robots.ts` 对 8 个 AI UA（GPTBot、OAI-SearchBot、ChatGPT-User、ClaudeBot、PerplexityBot、Google-Extended、Applebot-Extended、CCBot）显式 `Allow: /`，其余走 `*`，`Disallow: /api/`；线上 robots.txt 含 8 组 AI UA 规则。
3. **内容形态不利于被引用**。页面是 hero + 卡片 + 对比表的营销布局，缺少可摘取的「结论式」段落、缺少带口径的数据、缺少可验证的第三方引用。FAQ 的答案藏在 `<details>` 折叠里、单条 200–600 字含多级列表，LLM 抽取成本高、置信度低。
   > ◐ 部分处理：3 个指南页均以「先给结论」段落开头，并带口径表格（码率档位、硬件要求、平台支持）；FAQ 答案改由 `FaqAnswer` 渲染，首段加粗直答后展开。第三方引用与 `quickRef` 结构化数据未做；FAQ 仍在 `<details>` 内。
4. **实体信息太薄**。`Organization` 只有 `name` / `url` / `logo` / `description`（`lib/jsonld-schemas.ts:233`），没有 `sameAs`、没有 `contactPoint`、没有 `foundingDate`。唯一强锚点是下载源指向 GitHub / Gitee release，但这个可验证的第三方关系没有写进 schema。
   > ◐ 部分处理：`Organization.sameAs` 已补 2 条（GitHub / Gitee）。`contactPoint`、`foundingDate` 仍未加——项目为社区项目，无公开联系邮箱与成立日期口径。`lib/jsonld-schemas.ts:233` 引用准确（当时「暂不写 sameAs」的 TODO 注释在 `:229`，已同步更新）。
5. **品牌命名不一致**。站点名 `temstream`（小写）、企业页 `TemStream`（`i18n/messages/zh.json:596`）、淘宝店铺「宇优龙虾工坊」—— 三个名字对生成式引擎的实体合并很不利。
   > ✅ 已处理：中英词条中 `TemStream` 全部改为小写 `temstream`（含企业页 `seoTitle` / `seoDescription` 及正文，`zh.json:596` 当时引用准确）；淘宝店铺名属外部平台，未改。
6. **英文站是直译**，海外生成式引擎（ChatGPT / Perplexity）很难把 temstream 识别为 Moonlight + Sunshine 的权威中文信息源。
   > ◐ 部分处理：3 个新指南页的英文为独立成文（非逐句直译）；存量页面仍为直译，未做独立的英文关键词布局。

---

## 四、AEO（答案引擎优化）

**现状：基础设施到位，文本质量和覆盖度没跟上。**

### 4.1 做对的

- 三个 FAQ 页（`/faq`、`/lan-faq`、`/box-faq`）都有 `FAQPage` schema，`mainEntity` 与可见 `<details>` 一一对应（修复后扩展至 6 页：另含 `/compare`、`/performance`、`/devices` 三个指南页，均带 `FAQPage`）
- 两个教程页（`/tutorial`、`/lan-tutorial`）有 `HowTo` schema，4 步映射准确

### 4.2 收益预期需要修正

Google 已在 2023 年把 FAQ 富媒体结果限制为政府 / 医疗机构，HowTo 富媒体结果也已下线。这两类 schema 现在对 Google SERP 基本没有直接富媒体收益，价值转移到 Bing / 百度 / 答案引擎 / LLM 的语义理解上 —— 而这恰恰要求文本本身干净，恰好踩在第 2.2 节第 3 条的 markdown 残留上。

### 4.3 问题

> 处理状态（2026-12-29）：第 1 条 ✅、第 2 条 ◐（并更正统计口径）、第 3 条未处理。

- **答案结构不是 AEO 友好型**：单条答案 200–600 字、混排多级列表，缺少「一句话直答（40–60 词）+ 展开」的黄金结构。答案引擎优先抽取前置的直接答复。
  > ✅ 已处理：新增 `components/FaqAnswer.tsx`，把每条答案的首段（空行前）加粗作直答、其余按段展开；三个 FAQ 页（faq、lan-faq、box-faq）与三个指南页统一使用。
- **问题覆盖只有 26 条**（9 + 9 + 6），集中在账号 / 设备 / 隧道 / 黑屏 / 离线。答案引擎高频会回答的问题站点没有对应内容可被引用：
  > ⚠ 修订（条数与算术）：分析时点为 **24 条**（faq 9 + lan-faq 9 + box-faq 6），原文「26 条」有误。现为 **30 条**（faq 14 + lan-faq 10 + box-faq 6，新增 6 条），另有 3 个指南页的 16 条 FAQ（5 + 5 + 6），全站 FAQ 合计 46 条。下文所列 6 个缺口问题均已由 3 个指南页覆盖。
  - Moonlight 支持哪些设备 → `/devices`
  - Sunshine 硬件要求 → `/performance`
  - 串流延迟多少 → `/performance`
  - 需要多少带宽 → `/performance`
  - 与 Parsec / Steam Link 对比 → `/compare`
  - 是否真的免费 → `/compare`、`/faq`
- **`quickRef` 速查表是很好的 AEO 素材**（现象 → 动作的二元结构），但只是 HTML 表格，没有对应结构化数据，也没有独立可引用的 URL 锚点。
  > 未处理（保留）：`quickRef` 仍是 HTML 表格，未加锚点或结构化数据。

---

## 五、改进优先级建议

| 级别 | 事项 | 处理状态 |
| --- | --- | --- |
| **P0** | 清理 FAQ 答案里的 `**` markdown（用户可见 + 进 schema） | ✅ 已处理 |
| **P0** | 补 `/llms.txt`；robots.txt 增加 AI 爬虫显式规则 | ✅ 已处理 |
| **P1** | 修正 wan / lan / tutorial / box 的标题层级（h1 → h2 → h3） | ✅ 已处理 |
| **P1** | FAQ 答案改为「一句话直答 + 展开」结构，补高频问题 | ✅ 已处理（FAQ 改成首段加粗直答；新增 6 条 FAQ + 3 个指南页 16 条 FAQ） |
| **P2** | 补长尾内容页（对比、带宽 / 延迟要求、设备兼容、故障排查专题） | ◐ 3/4：对比、带宽与硬件、设备兼容已做；**故障排查专题未做** |
| **P2** | `Organization` 补 `sameAs`（GitHub / Gitee）、统一品牌名、加可见面包屑与内容更新时间、页脚内链 | ✅ 已全部处理 |
| **P3** | `Product` / `Offer`、`VideoObject` schema；按页面区分 lastmod；淘宝链接加 `rel="sponsored"` | 未做（保留；`sponsored` 经核定非强制，待定性） |

---

## 附录：线上实测数据（2026-12-29 分析时点快照，修复前）

> 以下为**修复前**的线上抓取结果，保留作对照；修复后的线上复测数据见第六节。

### 状态码

| URL | 状态 |
| --- | --- |
| `/` | 308 → `/zh` |
| `/zh`、`/en` | 200 |
| `/zh/faq`、`/zh/box`、`/zh/wan`、`/zh/lan`、`/zh/enterprise-lan` | 200 |
| `/en/box`、`/en/box-faq`、`/en/enterprise-lan` | 200 |
| `/sitemap.xml` | 200（24 个 `<loc>`） |
| `/robots.txt` | 200 |
| `/llms.txt` | **404** |
| `/zh/nope` | 404 |

### 首页 `<head>` 关键标签

```
<title>temstream · Moonlight + Sunshine 中文指南</title>
<link rel="canonical" href="https://www.temstream.cloud/zh"/>
<link rel="alternate" hrefLang="zh" href="https://www.temstream.cloud/zh"/>
<link rel="alternate" hrefLang="en" href="https://www.temstream.cloud/en"/>
<link rel="alternate" hrefLang="x-default" href="https://www.temstream.cloud/zh"/>
<meta property="og:image" content="https://www.temstream.cloud/opengraph-image"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta name="twitter:card" content="summary_large_image"/>
<html lang="zh">
```

### sitemap 覆盖

24 个 URL = 12 路径 × 2 语言，路径列表：

```
'' /wan /download /tutorial /faq
/lan /lan-download /lan-tutorial /lan-faq
/enterprise-lan /box /box-faq
```

所有 URL 的 `lastmod` 一致（固定常量），未按页面区分。

---

## 六、处理结果（2026-12-29）

按本报告成立项分三批实施并推送上线（`origin/main` 至 `2e0faab`），随后对线上 30 个 URL 做了全量复测。

| 批次 | 提交 | 主要内容 |
| --- | --- | --- |
| 第一批（P0/P1 核心） | `8e9df22` | 清理 FAQ `**` 并加 `FaqAnswer` 直答结构；新增 `/llms.txt`；`robots.ts` 显式允许 8 个 AI UA；修正 wan / lan / tutorial / box 标题层级；`Organization.sameAs`；FAQPage / HowTo `dateModified`；新增 6 条 FAQ（faq +5、lan-faq +1）；品牌统一小写 `temstream` |
| 第二批（P2 信任与内链，批次 C） | `d531448` | 新增 `Breadcrumb`（14 页可见面包屑，与 schema 共用 `buildBreadcrumbItems`）与 `ContentUpdated`（8 个内容页显示最后更新）；`Footer` 改为服务端组件并新增 12 条内链；`sitemap` / `llms.txt` / JSON-LD 日期统一取自 `CONTENT_UPDATED` |
| 第三批（P2 长尾，批次 C6） | `2e0faab` | 新增 `/compare`、`/performance`、`/devices` 三个双语指南页（各含结论直答、h2 分节、表格、5–6 条 FAQ、内链）；新增 `GuidePage` 与 `Article` schema；`SITE_PAGES` 扩到 15 条；页脚新增「指南」分组；`validate-jsonld` 增加 `Article` 校验 |

### 线上复测结果（`https://www.temstream.cloud`，部署后）

| 检查项 | 结果 |
| --- | --- |
| 30 个 URL 状态码 | 全部 200 |
| canonical / hreflang | 30/30 自引用；hreflang 全站 `zh` / `en` / `x-default` |
| 分享元数据 | `og:image`（1200×630，200 image/png）、`og:site_name`、`twitter:card` 30/30 存在 |
| 可见面包屑 | 28 个 URL（14 个非首页页面 × 2 语言），含 `aria-current="page"` |
| 可见「最后更新」 | 16 个 URL（8 个内容页 × 2 语言） |
| 标题层级 | 每页 h1 唯一，h1 → h2 无跳级 |
| FAQ 可见 `**` | 6 个 FAQ/指南页均为 0 |
| FAQ 条数 | 全站 46 条（faq 14、lan-faq 10、box-faq 6、compare 5、performance 5、devices 6） |
| JSON-LD | `pnpm validate:jsonld` 30 页 / 114 载荷通过；指南页含 `Article` + `FAQPage` + `BreadcrumbList`；FAQPage / HowTo / Article 的日期均为 `2026-12-29` |
| `Organization.sameAs` | 2 条（GitHub / Gitee） |
| `/llms.txt` | 200，`text/plain`，30 条链接（30 条均唯一） |
| `/sitemap.xml` | 30 条 `loc`，`lastmod` 全为 `2026-12-29`，90 条 hreflang 交替链接 |
| `/robots.txt` | 8 个 AI UA 显式 Allow；`Disallow: /api/` |
| 重定向 | `/` → 308 `/zh`；`/?utm_source=x` → 308 `/zh?utm_source=x`；`/compare` → 308 `/zh/compare`（保留 query）；尾斜杠 308 |
| 404 | `/zh/nope`、`/en/nope`、`/foo-bar` 均 404 |
| 安全响应头 | HSTS、`X-Frame-Options: SAMEORIGIN`、`Permissions-Policy` 生效；`X-Nextjs-Prerender: 1` |

### 文档修订说明（本报告原文不准确处）

| # | 原句 | 实际 | 处理 |
| --- | --- | --- | --- |
| 1 | 「问题覆盖只有 26 条（9 + 9 + 6）」 | 24 条（9 + 9 + 6），现 30 条 | 见 §4.3 修订 |
| 2 | 「页面上出现了 16 个 `**` 字面量」 | 中文 4 处（faq 2 + box-faq 2）、英文 3 处，且不止 `/faq` | 见 §2.2-3 修订 |
| 3 | 「`/zh/wan` 只有一张卡片 + 三条要点」 | 3 张卡片 + need 列表 | 见 §2.2-1 修订 |
| 4 | 「`/zh/box` h1 → h3，缺 h2」 | 有 h2（对比区），顺序为 h1 → h3 → h2 | 见 §2.2-2 修订 |
| 5 | 淘宝 / 企业外链「应按付费链接加 `sponsored`」 | 自家店铺 / 合作方官网，非付费或联盟链接，`sponsored` 非强制 | 见 §2.2-7 修订 |
| 6 | 行号引用 | 多数准确；`sitemap.ts:21`、`wan/page.tsx:195`、`box/page.tsx:63/262`、`zh.json:312/596`、`faq/page.tsx:91`、`Navbar.tsx:35`、`jsonld-schemas.ts:233` 均正确；`jsonld-schemas.ts:160` 实为 `:164`（同文件 `:12-14` 另有同主题注释），`site-config.ts:30` 指的是 `SITE_URL` 定义、apex 注释在 `:9-21` | 各条内已注明 |

## 七、后续待办（本轮未做）

| 优先级 | 事项 | 说明 |
| --- | --- | --- |
| ~~P1~~ ✅ | 故障排查专题长尾页 | 2026-12-29 已上线 `/troubleshooting`，见下方追加说明 |
| P2 | 「关于」「联系我们」页面；作者署名 | E-E-A-T 剩余缺口 |
| P2 | `quickRef` 速查表加独立锚点 / 结构化数据 | AEO 可引用性 |
| P3 | `Product` / `Offer`（`/box` 需先有价格口径）、`VideoObject`（教程页）、按页 `lastmod`、`zh-Hans` hreflang、每页独立 `og:image` | 见各条 |
| P3 | 新指南页 `og:type` 由 `website` 改 `article` | 页内已有 `Article` schema |
| — | 运维：Vercel 配 `GITHUB_TOKEN`；CSP 以 Report-Only 起步 | 来自 `CODE_REVIEW.md` 遗留项 |

### 2026-12-29 追加：故障排查专题页上线

第六节复测后追加的变更（第六节中的 30 URL / 114 载荷 / 12 条页脚链接为追加前数据）：

| 项 | 结果 |
| --- | --- |
| 新增页面 | `/zh/troubleshooting`、`/en/troubleshooting`，全站 **16 路径 × 2 = 32 URL** |
| 内容 | 6 个 h2 分节（一页速查表 11 行「现象 → 先做什么 → 场景」、通用三步、连不上 / 列表为空 / 离线、黑屏、卡顿 / 模糊 / 延迟、没声音与共享磁盘）+ 7 条 FAQ + 4 条相关内链；每节带口径 `note` |
| 接入 | `lib/seo.ts` 增 `troubleshooting` 面包屑分类；`SITE_PAGES` 16 条；Footer「指南」分组 4 条（页脚共 13 条）；`/llms.txt` 32 条；`validate-jsonld` 覆盖 32 页 |
| JSON-LD | 新页中英各输出 `Article` + `FAQPage`（7 问）+ `BreadcrumbList`；`validate:jsonld` 32 页 / 124 载荷通过 |
| 实测（本地 3000） | 两语言 200；canonical/hreflang/og:image 正常；可见面包屑「首页 / 故障排查」「Home / Troubleshooting」；标题 h1 → h2×8；FAQ 7 条；llms.txt 32 条链接；sitemap 32 条 `loc` + 96 条 hreflang；`/troubleshooting` 308 到 `/zh/troubleshooting`（保留 query）；旧页回归 200 |
| 待做 | `Product`/`Offer`、`VideoObject`、按页 `lastmod`、`zh-Hans`、`og:type: article`、「关于」/联系页、作者署名、`quickRef` 锚点等保持不变 |

---

## 八、当前状态复测（2026-12-29，线上 32 URL 全量抓取）

**性质**：只读核查，未改动任何业务代码。方法：抓取线上 `https://www.temstream.cloud` 的 sitemap 全部 32 个 URL，逐页解析 `<head>`、标题层级、JSON-LD、可见文本长度、正文内链与锚点；本地跑 `pnpm validate:jsonld`。

### 8.1 结论与评分（复测时点）

| 维度 | 上次（修复前） | 当前 | 一句话结论 |
| --- | --- | --- | --- |
| **SEO 技术面** | 8.5 | **8.5** | 无回退；canonical / hreflang / sitemap / JSON-LD / 重定向 / 面包屑全部在线上验证通过 |
| **SEO 内容面** | 4 | **6** | 长尾页补齐到 4 个，但承接主词根的 4 个核心页正文仍不足千字 |
| **GEO** | 2 | **5** | `llms.txt`、AI 爬虫显式策略、结论式段落都已落地；缺一手来源引用与实体深度 |
| **AEO** | 5 | **5.5** | 53 条 FAQ + 首段直答到位；问题文本不在标题大纲里，且跨页重复 |

### 8.2 复测确认无回退的项

| 检查项 | 结果 |
| --- | --- |
| 状态码 | 32/32 返回 200；`/` → 308 `/zh`；`/zh/nope` → 404 |
| canonical | 32/32 自引用 |
| hreflang | 全站 `zh` / `en` / `x-default` 三件套，无缺项 |
| h1 | 每页唯一 |
| 分享元数据 | `og:image` + `twitter:card` 32/32 存在 |
| FAQ 可见 `**` 残留 | 0 |
| JSON-LD | 本地 `pnpm validate:jsonld`：32 页 / 124 载荷全部通过 |
| `/llms.txt` | 200，含 32 条页面链接 + 关键事实段 |
| `/robots.txt` | 8 个 AI UA 显式 Allow，`Disallow: /api/`、`Host`、`Sitemap` 齐全 |
| 可见面包屑 | 30 个 URL（15 个非首页页 × 2 语言），首页按设计不渲染 |
| 可见「最后更新」 | 18 个 URL（9 个内容页 × 2 语言） |
| FAQ 总量 | 53 条（faq 14、lan-faq 10、box-faq 6、compare 5、performance 5、devices 6、troubleshooting 7） |

### 8.3 新发现的问题（此前报告未覆盖，按影响排序）

#### 1. FAQ 问题文本不在标题大纲里，`/box-faq` 整页没有 h2（AEO / GEO）

7 个 FAQ 页的 53 条问题全部渲染在 `<details><summary><span>` 中（`app/[locale]/faq/page.tsx` 的 `items.map`），页面大纲里没有任何问题文本。实测标题数：

| 页面 | h1 | h2 | 说明 |
| --- | --- | --- | --- |
| `/zh/faq`、`/en/faq` | 1 | 1 | 唯一的 h2 是「一页速查」 |
| `/zh/lan-faq`、`/en/lan-faq` | 1 | 1 | 同上 |
| `/zh/box-faq`、`/en/box-faq` | 1 | **0** | 无速查表，整页只有 h1 |
| `/zh/compare` 等 4 个指南页 | 1 | 7–8 | FAQ 区块有 h2，但单条问题仍不是标题 |

第六节「每页 h1 唯一，h1 → h2 无跳级」对 `/box-faq` 不成立——它是 h1 之后直接没有 h2。答案引擎与 LLM 抽取文档大纲时，问题与答案都不在结构里，只能靠正文顺序猜。

#### 2. 4 个指南页的 `Article` 缺 `image`（`publisher` 未内联 `logo`）

`/compare`、`/performance`、`/devices`、`/troubleshooting` 的 `Article` 载荷有 `headline` / `description` / `url` / `mainEntityOfPage` / `datePublished` / `dateModified` / `author` / `publisher` / `isPartOf`，但：

- `image` 缺失（站点已有 1200×630 的 `/opengraph-image` 可直接复用）
- 内联 `publisher` 未带 `logo`（根 `Organization` 载荷 `:294` 起是有 `logo` 的；内联对象带 `@id: ...#organization`，按 JSON-LD 语义会合并解析，因此不算硬缺失，但显式内联更稳妥）

其中 `image` 是确定缺口；Google 的 Article 富媒体结果要求 `image`，publisher 的 logo 通过 `@id` 可解析，属可选的加固项。

#### 3. 4 个指南页零外链，无一手来源

`/compare`、`/performance`、`/devices`、`/troubleshooting` 的外链数均为 0。文中出现「Parsec 免费版有上限」「Steam Link 硬件已停产多年」「Moonlight 客户端支持 iOS / Apple TV / Steam Link / 树莓派」这类可核验事实，却不引用任何一手来源（Sunshine / Moonlight 官方仓库、Parsec 定价页、Steam 商店页）。GEO 场景下，被生成式引擎采信的前提是内容可核验；缺出处会直接压低引用置信度。

#### 4. 跨页 FAQ 主题重复（关键词内耗）

53 条 FAQ 中存在明显重叠，同一问题在不同 URL 上以不同措辞给出近似答案：

| 主题 | 出现位置 |
| --- | --- |
| 黑屏 | `/zh/faq`、`/zh/troubleshooting` |
| 隧道未就绪 | `/zh/faq`、`/zh/troubleshooting` |
| 填了 IP / 密码连不上 | `/zh/faq`、`/zh/lan-faq`、`/zh/troubleshooting` |
| 主机离线 | `/zh/faq`、`/zh/lan-faq`、`/zh/troubleshooting` |
| 延迟 | `/zh/faq`、`/zh/lan-faq`、`/zh/box-faq`、`/zh/compare`、`/zh/troubleshooting`（5 处） |
| 带宽 | `/zh/faq`、`/zh/performance` |
| Parsec / Steam Link 对比 | `/zh/faq`、`/zh/compare` |
| 共享盘 | `/zh/faq`、`/zh/box-faq` |

后果是 `FAQPage` 信号被分散，生成式引擎在「选哪个页面当答案来源」上摇摆。取舍建议：`/troubleshooting` 独占排错类、`/compare` 独占竞品对比、`/faq` 只留账号 / 安装 / 机制类，并把被移走的问题改成指向权威页的一句话 + 内链。

#### 5. 承接主词根的 4 个核心页正文仍偏薄

可见文本长度（去标签后字符数）：

| 页面 | 字符数 | 对比 |
| --- | --- | --- |
| `/zh/wan` | 663 | 指南页的约 1/5 |
| `/zh/tutorial` | 712 | 指南页的约 1/5 |
| `/zh/lan` | 792 | 指南页的约 1/5 |
| `/zh/lan-tutorial` | 883 | 指南页的约 1/4 |
| `/zh/compare` / `performance` / `devices` | 3487–3643 | — |
| `/zh/troubleshooting` | 4787 | — |

「Moonlight / Sunshine / 串流」这三个主词根目前只有这四页在承接，篇幅只有长尾页的 1/4–1/5。技术面分数再高，权重仍然压在最薄的几页上。

#### 6. 核心页 CTA 锚文本浪费

`/zh/wan` 与 `/zh/lan` 的三张卡片 CTA 锚文本全部是「进入」（分别指向下载 / 教程 / 常见问题）；`/zh/faq`、`/zh/tutorial` 的正文内除面包屑与场景切换外没有任何指向其他页的链接。相比之下指南页的正文内链带完整描述性锚文本（如「带宽、延迟与硬件要求 · 不同分辨率与帧率需要多少码率…」）。建议把「进入」换成「下载 Sunshine 与 Moonlight」「4 步广域网教程」「广域网常见问题」。

#### 7. 两张下载页内容高度重叠

`/zh/download`（1221 字符）与 `/zh/lan-download`（1180 字符）二元词重合度约 0.54（按全页文本含导航页脚算 Dice 约 0.66，口径不同数值略有出入），各有 9 处外链（去重 7 个 href：gitee releases 首页重复 3 次），同指 gitee / github 的三个安装包名。两页外链并非完全相同——`/download` 用 release tag `v1.0`，`/lan-download` 用 `lan_v1.0`（`lib/downloads.ts` 的 `WAN_TAG` / `LAN_TAG`），正文与结构基本一致，仅排序与引导语不同，本质是同一批下载资产的两次包装。搜索引擎大概率只保留其一，或判为重复内容。

#### 8. 速查表锚点不一致

`/zh/troubleshooting` 的速查表有 `id="quick-table"`，6 个分节各有 id（`first-three`、`cannot-connect`、`black-screen`、`lag`、`no-audio` 等），可被深链引用；`/zh/faq` 与 `/zh/lan-faq` 的「一页速查」表格没有任何 id。此前报告把 quickRef 锚点整体记为「未做」，实际是部分页面已做、部分没做。

### 8.4 仍然成立的老问题（未做）

- 无「关于」「联系我们」页面；`Article.author` 仍是组织，无真人署名（E-E-A-T）
- `/box` 无 `Product` / `Offer`；教程页 B 站视频无 `VideoObject`（且 iframe 点击后才注入）
- sitemap 32 条 `lastmod` 全为 `2026-12-29`，未按页面区分
- hreflang 使用 `zh` 而非 `zh-Hans`
- `og:image` 全站共用一张；4 个指南页 `og:type` 仍是 `website`（页内已有 `Article`）
- 英文站除 4 个指南页外仍为直译，未做独立英文关键词布局
- 淘宝 / 企业外链 `rel`（已核定非强制，保持不变）

### 8.5 建议优先级

| 级别 | 事项 | 依据 |
| --- | --- | --- |
| **P1** | 7 个 FAQ 页的 53 条问题改为标题（h2 或 h3），`/box-faq` 补 h2 | 8.3-1 |
| **P1** | 4 个指南页 `Article` 补 `image`（可顺带内联 `publisher.logo`） | 8.3-2 |
| **P2** | 消解跨页 FAQ 重复，指定各主题的权威页 | 8.3-4 |
| **P2** | 4 个指南页补一手来源外链（官方仓库 / 定价页 / 商店页） | 8.3-3 |
| **P2** | 核心四页正文加厚；CTA 锚文本由「进入」改为描述性文本 | 8.3-5、8.3-6 |
| **P2** | 两张下载页差异化或合并 | 8.3-7 |
| **P3** | `og:type: article`；`/faq`、`/lan-faq` 速查表补锚点；`Product`/`Offer`、`VideoObject`、按页 `lastmod`、`zh-Hans`、「关于」/联系页、真人署名 | 8.3-8、8.4 |

### 8.6 附录：复测原始数据

**页面矩阵（线上实测）**

| URL | 字符 | h1/h2/h3 | 表格 | FAQ | 外链 | JSON-LD |
| --- | --- | --- | --- | --- | --- | --- |
| `/zh` | 2202 | 1/3/13 | 1 | 0 | 0 | Organization、WebSite |
| `/zh/wan` | 663 | 1/4/0 | 0 | 0 | 0 | +BreadcrumbList |
| `/zh/download` | 1221 | 1/2/4 | 0 | 0 | 9 | +BreadcrumbList |
| `/zh/tutorial` | 712 | 1/4/0 | 0 | 0 | 1 | +HowTo、BreadcrumbList |
| `/zh/faq` | 5413 | 1/1/0 | 1 | 14 | 0 | +FAQPage、BreadcrumbList |
| `/zh/lan` | 792 | 1/4/0 | 0 | 0 | 0 | +BreadcrumbList |
| `/zh/lan-download` | 1180 | 1/2/3 | 0 | 0 | 9 | +BreadcrumbList |
| `/zh/lan-tutorial` | 883 | 1/4/0 | 0 | 0 | 0 | +HowTo、BreadcrumbList |
| `/zh/lan-faq` | 4370 | 1/1/0 | 1 | 10 | 0 | +FAQPage、BreadcrumbList |
| `/zh/enterprise-lan` | 2027 | 1/5/13 | 1 | 0 | 2 | +BreadcrumbList |
| `/zh/box` | 2131 | 1/4/0 | 1 | 0 | 1 | +BreadcrumbList |
| `/zh/box-faq` | 2452 | 1/**0**/0 | 0 | 6 | 0 | +FAQPage、BreadcrumbList |
| `/zh/compare` | 3643 | 1/8/0 | 1 | 5 | 0 | +Article、FAQPage、BreadcrumbList |
| `/zh/performance` | 3526 | 1/7/0 | 2 | 5 | 0 | +Article、FAQPage、BreadcrumbList |
| `/zh/devices` | 3487 | 1/7/0 | 2 | 6 | 0 | +Article、FAQPage、BreadcrumbList |
| `/zh/troubleshooting` | 4787 | 1/8/0 | 1 | 7 | 0 | +Article、FAQPage、BreadcrumbList |

英文页结构与中文页一一对应，`/en/box-faq` 同样 h2 = 0。

**内部链接结构**：全站每个页面都通过主导航（5 条）+ 页脚（13 条）覆盖全部 16 条同语言路径，因此任意两页之间都可达；差别在正文内链——指南页有 4 条带描述性锚文本的相关内链，核心页基本没有。

**标题与描述长度**：中文标题 19–59 字符、描述 54–130 字符；英文标题 44–75 字符、描述 136–317 字符。`/zh/lan-faq` 描述 54 字符偏短，`/en/enterprise-lan` 描述 317 字符会被截断。

**页面体积**：HTML 43–88 KB，全静态预渲染，除教程页一张封面图外无图片资源，Core Web Vitals 风险低。

