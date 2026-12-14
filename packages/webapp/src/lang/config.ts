/** Locale codes that the application can load from its translation catalogs. */
export const SUPPORTED_LOCALES = ['en', 'ar', 'my'];

/** Preserves Latin digits in interpolated Myanmar messages and number formats. */
export function getMessageLocale(locale: string): string {
  return locale === 'my' ? 'my-u-nu-latn' : locale;
}

/** Keeps Myanmar dates in the existing English presentation and Arabic dates localized. */
export function getMomentLocale(locale: string): string {
  return locale === 'ar' ? 'ar-ly' : locale === 'my' ? 'en' : locale;
}
