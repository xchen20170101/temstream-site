# temstream 站点 SEO / GEO / AEO 分析报告

- **分析日期**：2026-12-29
- **分析范围**：`D:\self_project\temstream-site` 全量源码 + 线上站点 `https://www.temstream.cloud` 实测抓取
- **验证方式**：源码通读 + 线上 HTTP 抓取（robots.txt / sitemap.xml / 各页 `<head>` / 标题层级 / JSON-LD / 状态码）
- **性质**：仅分析，未改动任何代码

---

## 一、总体判断

| 维度 | 评分 | 一句话结论 |
| --- | --- | --- |
| **SEO**（技术面） | 8.5 / 10 | 路由、canonical、hreflang、sitemap、JSON-LD 的工程完成度高于同规模站点 |
| **SEO**（内容面） | 4 / 10 | 全站仅 24 个 URL，内容以营销卡片为主，长尾关键词几乎零覆盖 |
| **GEO**（生成式引擎） | 2 / 10 | 基本是空白：无 llms.txt、无 AI 爬虫策略、实体信息薄、内容形态不可引用 |
| **AEO**（答案引擎） | 5 / 10 | schema 骨架齐备，但答案文本质量与问题覆盖度撑不起来 |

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

### 2.2 问题（按影响排序）

#### 1. 内容体量是最大天花板

全站 12 个页面 × 2 语言 = 24 URL。教程页 4 步、正文约 300 字；`/zh/wan` 只有一张卡片 + 三条要点。核心词根只有「Moonlight / Sunshine / 串流」，没有承接长尾搜索的落地页：

- 「Sunshine 黑屏怎么办」
- 「串流需要多少带宽」
- 「Moonlight 支持哪些设备」
- 「Sunshine vs Parsec / Steam Link」

技术面再完美，也只能把这一个词根排上去。

#### 2. 标题层级断层

线上实测结果：

| 页面 | 实际层级 | 问题 |
| --- | --- | --- |
| `/zh/wan`、`/zh/lan` | h1 → h3 | 缺 h2；「你需要准备什么」用 `<p>` 渲染（`app/[locale]/wan/page.tsx:195`） |
| `/zh/tutorial`、`/zh/lan-tutorial` | h1 → h3 | 4 个步骤标题是 h3 |
| `/zh/box` | h1 → h3 | 两个核心卖点 USBIP / Samba 是 h3（`app/[locale]/box/page.tsx:63`） |

搜索引擎与 LLM 抽取文档大纲时，会把页面的主体内容判成次级节点。

#### 3. FAQ 答案里残留 Markdown `**`（P0）

`i18n/messages/zh.json:312` 的答案包含 `**管理端**`，而 `app/[locale]/faq/page.tsx:91` 使用 `whitespace-pre-line` 原样渲染 —— 线上抓取确认页面上出现了 16 个 `**` 字面量。同一段文本还进入了 `FAQPage` 的 `acceptedAnswer.text`。

**这是目前唯一一处用户和答案引擎都会直接看到的硬伤。**

#### 4. 面包屑只有 schema，没有可见 UI

`lib/seo.ts:127` 的注释自认「可见 UI 尚未渲染面包屑」。Google 建议 breadcrumb 结构化数据与页面可见面包屑保持一致；当前等于只给机器看、用户看不到，且结构化数据缺少对应的可见文本支撑。

#### 5. 页脚零链接

`components/Footer.tsx` 只有 logo + 免责声明 + 版权，全站唯一的全局链接区没有任何内链。同时下载 / 教程 / FAQ 三类页面不在主导航（`components/Navbar.tsx:35` 只有 5 个入口），只能靠首页卡片与 `SectionContext` 到达，内链权重分配偏弱。

#### 6. E-E-A-T 要素缺失

- 无「关于」「联系我们」页面
- 无作者署名
- 无可见的内容更新时间
- `Organization` 没有 `sameAs`（明明有 GitHub / Gitee 仓库）
- 全站 JSON-LD 没有任何 `datePublished` / `dateModified`

考虑到下载页直接引导用户安装第三方 exe，信任信号缺失的负面影响被放大。

#### 7. 商业外链缺 `rel="sponsored"`

`app/[locale]/box/page.tsx:262` 的淘宝购买链接（URL 带 spm 追踪参数）只有 `rel="noopener noreferrer"`，Google 对付费 / 推广链接要求 `sponsored`。企业页的 `ENTERPRISE_CONTACT_URL` 同理。

#### 8. 其他细节

- sitemap 24 个 URL 共用同一个 `lastmod`（`app/sitemap.ts:21`），未按页面实际更新时间区分
- `/zh/box` 是电商落地页却无 `Product` / `Offer` schema（无价格、无 SKU、无库存）
- B 站教程无 `VideoObject` schema，且 iframe 点击后才注入，搜索引擎抓不到视频实体
- `og:image` 全站共用一张图，社交分享无差异化
- hreflang 使用 `zh` 而非 `zh-Hans` / `zh-CN`
- 英文站是中文站直译，未做独立英文关键词布局

---

## 三、GEO（生成式引擎优化）

**现状：接近空白。**

1. **`/llms.txt` 不存在**（线上实测 404）。没有任何面向 LLM 的站点摘要或内容索引。
2. **robots.txt 没有 AI 爬虫策略**。GPTBot / OAI-SearchBot / ClaudeBot / PerplexityBot / Google-Extended / Applebot-Extended 全部靠 `User-Agent: *` 隐式放行。好处是能被抓；坏处是没有意图表达，且一旦 Vercel / 平台层调整 AI 爬虫默认策略就没有缓冲余地。
3. **内容形态不利于被引用**。页面是 hero + 卡片 + 对比表的营销布局，缺少可摘取的「结论式」段落、缺少带口径的数据、缺少可验证的第三方引用。FAQ 的答案藏在 `<details>` 折叠里、单条 200–600 字含多级列表，LLM 抽取成本高、置信度低。
4. **实体信息太薄**。`Organization` 只有 `name` / `url` / `logo` / `description`（`lib/jsonld-schemas.ts:233`），没有 `sameAs`、没有 `contactPoint`、没有 `foundingDate`。唯一强锚点是下载源指向 GitHub / Gitee release，但这个可验证的第三方关系没有写进 schema。
5. **品牌命名不一致**。站点名 `temstream`（小写）、企业页 `TemStream`（`i18n/messages/zh.json:596`）、淘宝店铺「宇优龙虾工坊」—— 三个名字对生成式引擎的实体合并很不利。
6. **英文站是直译**，海外生成式引擎（ChatGPT / Perplexity）很难把 temstream 识别为 Moonlight + Sunshine 的权威中文信息源。

---

## 四、AEO（答案引擎优化）

**现状：基础设施到位，文本质量和覆盖度没跟上。**

### 4.1 做对的

- 三个 FAQ 页（`/faq`、`/lan-faq`、`/box-faq`）都有 `FAQPage` schema，`mainEntity` 与可见 `<details>` 一一对应
- 两个教程页（`/tutorial`、`/lan-tutorial`）有 `HowTo` schema，4 步映射准确

### 4.2 收益预期需要修正

Google 已在 2023 年把 FAQ 富媒体结果限制为政府 / 医疗机构，HowTo 富媒体结果也已下线。这两类 schema 现在对 Google SERP 基本没有直接富媒体收益，价值转移到 Bing / 百度 / 答案引擎 / LLM 的语义理解上 —— 而这恰恰要求文本本身干净，恰好踩在第 2.2 节第 3 条的 markdown 残留上。

### 4.3 问题

- **答案结构不是 AEO 友好型**：单条答案 200–600 字、混排多级列表，缺少「一句话直答（40–60 词）+ 展开」的黄金结构。答案引擎优先抽取前置的直接答复。
- **问题覆盖只有 26 条**（9 + 9 + 6），集中在账号 / 设备 / 隧道 / 黑屏 / 离线。答案引擎高频会回答的问题站点没有对应内容可被引用：
  - Moonlight 支持哪些设备
  - Sunshine 硬件要求
  - 串流延迟多少
  - 需要多少带宽
  - 与 Parsec / Steam Link 对比
  - 是否真的免费
- **`quickRef` 速查表是很好的 AEO 素材**（现象 → 动作的二元结构），但只是 HTML 表格，没有对应结构化数据，也没有独立可引用的 URL 锚点。

---

## 五、改进优先级建议

| 级别 | 事项 |
| --- | --- |
| **P0** | 清理 FAQ 答案里的 `**` markdown（用户可见 + 进 schema） |
| **P0** | 补 `/llms.txt`；robots.txt 增加 AI 爬虫显式规则 |
| **P1** | 修正 wan / lan / tutorial / box 的标题层级（h1 → h2 → h3） |
| **P1** | FAQ 答案改为「一句话直答 + 展开」结构，补高频问题 |
| **P2** | 补长尾内容页（对比、带宽 / 延迟要求、设备兼容、故障排查专题） |
| **P2** | `Organization` 补 `sameAs`（GitHub / Gitee）、统一品牌名、加可见面包屑与内容更新时间、页脚内链 |
| **P3** | `Product` / `Offer`、`VideoObject` schema；按页面区分 lastmod；淘宝链接加 `rel="sponsored"` |

---

## 附录：线上实测数据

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
