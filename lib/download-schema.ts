import { buildSoftwareApplicationSchema, type Locale } from '@/lib/jsonld-schemas';
import { primaryUrl, type DownloadItem } from '@/lib/downloads';

/**
 * Map each `DownloadItem.id` to a Schema.org `operatingSystem` value.
 * Shared by the WAN and LAN download pages — the binaries are identical,
 * only the release tag differs. Keep the list short and human-readable;
 * unknown ids fall back to `item.platform`.
 */
export const OS_BY_DOWNLOAD_ID: Record<string, string> = {
  'moonlight-windows-x64': 'Windows 10, Windows 11',
  'moonlight-android-apk': 'Android 8.0',
  'sunshine-windows-installer': 'Windows 10, Windows 11',
};

/** Build one `SoftwareApplication` JSON-LD payload per download item. */
export function buildAppSchemas(items: DownloadItem[], locale: Locale, path: string) {
  return items.map((item) =>
    buildSoftwareApplicationSchema({
      id: item.id,
      name: item.label[locale],
      platform: item.platform,
      version: item.version,
      downloadUrl: primaryUrl(item, locale),
      operatingSystem: OS_BY_DOWNLOAD_ID[item.id] ?? item.platform,
      pagePath: path,
      locale,
    }),
  );
}
