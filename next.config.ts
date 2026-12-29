import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // 部署在 Vercel：middleware 负责 308 语言前缀跳转，下载页使用 ISR，
  // 因此不是 `output: 'export'` 的纯静态导出。
  // 站点没有需要优化的位图（图标与 OG 图均为运行时生成），关闭图片优化接口；
  // 同时这也消除了 CVE-2026-96889（Image Optimization API RCE）的暴露面，
  // 升级 Next 后不要移除这一项。
  images: { unoptimized: true },
  // 统一无尾斜杠的规范形式：`/zh/wan/` 会 308 到 `/zh/wan`。
  // （早期为了解决 middleware 重定向循环而打开了 skipTrailingSlashRedirect，
  //  结果两条 URL 都返回 200、只是靠 canonical 收敛，Search Console 会把
  //  尾斜杠版本记为「备用网页」。现在的 middleware 不再 rewrite，循环成因
  //  已不存在，因此恢复 Next.js 自带的规范化跳转。）
  trailingSlash: false,
};

export default withNextIntl(nextConfig);