/**
 * Lightweight runtime guards for `t.raw(...)` results.
 *
 * next-intl's `t.raw()` returns `any`, so a malformed translation file
 * (e.g. an array edited into a string) would only explode deep inside
 * rendering, far from the key that caused it. These helpers fail fast
 * with the offending key name instead.
 */

/** Assert `value` is an array and return it typed as `T[]`. */
export function rawList<T>(value: unknown, key: string): T[] {
  if (!Array.isArray(value)) {
    throw new Error(`i18n key "${key}" must be an array, got ${typeof value}`);
  }
  return value as T[];
}

/** Assert `value` is a plain object and return it typed as `T`. */
export function rawObject<T>(value: unknown, key: string): T {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`i18n key "${key}" must be an object`);
  }
  return value as T;
}
