export const LOCALES = {
  EN: "en",
  ID: "id",
};

export const DEFAULT_LOCALE = LOCALES.EN;
export const LANGUAGE_STORAGE_KEY = "web-beras.locale";

export const INTL_LOCALES = {
  [LOCALES.EN]: "en-US",
  [LOCALES.ID]: "id-ID",
};

// URL prefix for each locale (default locale has no prefix)
export const LOCALE_PREFIX = {
  [LOCALES.EN]: "",
  [LOCALES.ID]: "id-ID",
};

// All supported URL prefixes (excluding the default which has none)
export const SUPPORTED_PREFIXES = ["id-ID"];

export const getIntlLocale = (locale = DEFAULT_LOCALE) =>
  INTL_LOCALES[locale] || INTL_LOCALES[DEFAULT_LOCALE];

/**
 * Convert a URL prefix (e.g. "id-ID") to internal locale code (e.g. "id").
 * Returns DEFAULT_LOCALE if prefix is not recognized.
 */
export const localeFromPrefix = (prefix) => {
  for (const [locale, p] of Object.entries(LOCALE_PREFIX)) {
    if (p === prefix) return locale;
  }
  return DEFAULT_LOCALE;
};

/**
 * Get URL prefix for a given locale code.
 */
export const prefixFromLocale = (locale) =>
  LOCALE_PREFIX[locale] ?? LOCALE_PREFIX[DEFAULT_LOCALE];
