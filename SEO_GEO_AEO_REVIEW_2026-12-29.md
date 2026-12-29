# temstream 站点 SEO / GEO / AEO 评审报告

- **评审日期**：2026-12-29
- **评审方式**：源码通读（`app/`、`lib/`、`components/`、`i18n/`）+ 与既有 `SEO_GEO_AEO_ANALYSIS.md` 第八节复测结论对照
- **评审范围**：`D:\self_project\temstream-site` 全量源码
- **工作区状态**：除本评审文档（未跟踪）外工作区干净；最新提交 `1af39cd`（docs: 新增 SEO/GEO/AEO 当前状态复测章节）
- **性质**：只读评审，未改动任何业务代码

## 一、总体结论

当前网站的 SEO 技术面已经完成得相当扎实，GEO 已从空白进入“有基础设施、缺可信来源”的阶段，AEO 则处于“结构化数据齐全、但答案文本与大纲结构拖后腿”的阶段。既有 `SEO_GEO_AEO_ANALYSIS.md` 的第八节（2026-12-29 复测）仍基本准确，本次未发现已修复项回退。

| 维度 | 评分 | 一句话结论 |
| --- | --- | --- |
| SEO（技术面） | 8.5 / 10 | canonical / hreflang / sitemap / JSON-LD / 重定向 / 面包屑全部在线上验证通过，无回退 |
| SEO（内容面） | 6 / 10 | 长尾页补齐到 4 个，但承接主词根的 4 个核心页正文仍不足千字 |
| GEO（生成式引擎） | 5 / 10 | `llms.txt`、AI 爬虫显式策略、结论式段落已落地；缺一手来源引用与实体深度 |
| AEO（答案引擎） | 5.5 / 10 | 53 条 FAQ + 首段直答结构到位；问题文本不在标题大纲里，且跨页重复 |

---

## 二、SEO

### 2.1 做对的（源码确认）

| 项 | 证据 |
| --- | --- |
| canonical + hreflang + x-default 三件套 | `lib/seo.ts` 的 `makeAlternates`，每页自引用 |
| sitemap 32 条（16 路径 × 2 语言）带 per-locale alternates | `app/sitemap.ts:24-45`（32 URL 的说明注释在 `:9`） |
| robots.txt 显式放行 4 家中文引擎（6 条 UA 规则，Sogou / 360 各拆 2 条）+ 8 个 AI 爬虫 | `app/robots.ts:36-92` |
| JSON-LD 体系完整：Organization / WebSite / FAQPage / HowTo / SoftwareApplication / BreadcrumbList / Article | `lib/jsonld-schemas.ts` |
| 刻意不写假 `aggregateRating`、不编造 `address` / `foundingDate` | `lib/jsonld-schemas.ts:11-15, 274-284` 的注释 |
| 可见面包屑与 `BreadcrumbList` 共用 `buildBreadcrumbItems`，不脱节 | `lib/seo.ts:246` |
| `/llms.txt` 已落地，32 条链接 + 关键事实段 | `app/llms.txt/route.ts` |

### 2.2 仍存在的问题（按影响排序）

1. **FAQ 问题不在标题大纲里，`/box-faq` 整页没有 h2** —— 当前最实质的结构缺陷。`app/[locale]/box-faq/page.tsx:76-93` 把 6 个问题全部渲染在 `<details><summary><span>` 里，全页只有一个 `<h1>`（第 67 行），且导航 / 页脚 / 场景条均不含标题标签，h2 确为 0。`/faq`、`/lan-faq` 各只有 1 个 h2（「一页速查」）；4 个指南页 h2 数量正常（7–8 个：分节 + FAQ 标题 + 相关内链标题），但 53 条 FAQ 问题无一是标题。对搜索引擎和 LLM 抽取大纲都是打击。
2. **承接主词根的 4 个核心页正文偏薄**：`/wan`、`/tutorial`、`/lan`、`/lan-tutorial` 约 660–880 字符，只有长尾指南页（3500–4800 字符）的 1/4–1/5。主词根「Moonlight / Sunshine / 串流」的权重压在最薄的页面上。
3. **CTA 锚文本浪费**：`/wan`、`/lan` 的卡片 CTA 全部是「进入」，应改为「下载 Sunshine 与 Moonlight」「4 步广域网教程」等描述性文本。
4. **两张下载页高度重叠**：`/download` 与 `/lan-download` 只是同一批资产的两次包装（`WAN_TAG v1.0` vs `LAN_TAG lan_v1.0`），大概率只保留其一或判为重复内容。
5. **P3 项**：sitemap 32 条 `lastmod` 统一为 `CONTENT_UPDATED`；`/box` 无 `Product` / `Offer`；教程页无 `VideoObject`；指南页 `og:type` 仍是 `website`（`lib/seo.ts:38` 默认值，4 个指南页均未传 `type: 'article'`）；hreflang 用 `zh` 而非 `zh-Hans`；全站共用一张 `og:image`；无「关于」「联系我们」页面、无真人署名。

---

## 三、GEO（生成式引擎优化）

### 3.1 已落地

- `/llms.txt`（32 条链接 + 关键事实段）
- robots.txt 显式允许 8 个 AI UA
- 指南页「先给结论」段落与带口径表格
- `Organization.sameAs`（GitHub / Gitee）
- 品牌名统一为小写 `temstream`

### 3.2 关键缺口

1. **4 个指南页零外链** —— `compare` / `performance` / `devices` / `troubleshooting` 正文没有任何一手来源引用。文中「Parsec 免费版有上限」「Steam Link 硬件已停产」「Moonlight 支持 iOS / Apple TV」这类可核验事实没有出处，生成式引擎引用时置信度会被直接压低。这是 GEO 维度最该补的一项。
2. `Article` 缺 `image`（`lib/jsonld-schemas.ts:157-181`，可直接复用 `/opengraph-image`）；内联 `publisher` 未带 `logo`，虽能靠 `@id` 合并解析，但显式内联更稳妥。
3. 实体仍薄：无 `contactPoint`，作者仍是组织而非真人（属无真人署名问题的一部分）。
4. 英文站除 4 个指南页外仍是中文直译，未做独立英文关键词布局，海外生成式引擎难以把 temstream 识别为权威信息源。

---

## 四、AEO（答案引擎优化）

### 4.1 做对的

- 7 个 FAQ 页共 53 条 FAQ，均带 `FAQPage`。
- `FaqAnswer` 组件把每条多段答案的首段以白字中等字重（`font-medium`）前置作直答；单段答案（compare 1 条、devices 1 条、box-faq 1 条）整段直出，无单独加粗首段。
- `quickRef` 速查表有「现象 → 动作」二元结构（`troubleshooting` 页还加了 `id` 锚点）。

### 4.2 仍存在的问题

1. 问题文本不在标题大纲里（同 SEO 2.2-1），`/box-faq` h2 = 0。
2. **跨页 FAQ 重复**：延迟主题出现在 5 个页面（其中 `/box-faq` 那条是 USBIP 延迟，口径略宽）、黑屏 2 个、主机离线 3 个、「连不上」在 3 个（`/faq` 是「隧道未就绪 / 连不上服务器」，`/lan-faq` 与 `/troubleshooting` 才是「填 IP 连不上」）。信号被分散，答案引擎在选权威页时摇摆。建议：`/troubleshooting` 独占排错、`/compare` 独占竞品对比、`/faq` 只留账号 / 安装 / 机制类，被移走的问题改成一句话 + 内链。
3. `/faq`、`/lan-faq` 的速查表没有 id（`troubleshooting` 已有 `id="quick-table"`），锚点不一致。

> 预期管理：Google 已把 FAQ 富媒体结果限制为政府 / 医疗机构、HowTo 富媒体已下线，这两类 schema 的价值已转移到 Bing / 百度 / 答案引擎 / LLM 的语义理解上——而这恰恰要求文本本身干净、问题在结构里。现在这部分没跟上。

---

## 五、建议优先级

| 级别 | 事项 | 理由 |
| --- | --- | --- |
| **P1** | 53 条 FAQ 问题改为标题（h2 / h3），`/box-faq` 补 h2 | 唯一影响所有 FAQ 页的大纲问题 |
| **P1** | 4 个指南页 `Article` 补 `image`（顺带内联 `publisher.logo`） | 确定缺口，改动小 |
| **P2** | 4 个指南页补一手来源外链（官方仓库 / Parsec 定价页 / Steam 商店页） | GEO 引用置信度的核心 |
| **P2** | 消解跨页 FAQ 重复，指定各主题权威页 | 避免信号内耗 |
| **P2** | 核心四页加厚正文；CTA 锚文本描述化 | 主词根权重落点 |
| **P2** | 两张下载页差异化或合并 | 重复内容风险 |
| **P3** | `og:type: article`；速查表补锚点；`Product` / `Offer`、`VideoObject`、按页 `lastmod`、`zh-Hans`、「关于」/ 联系页、真人署名 | 长期补强 |
