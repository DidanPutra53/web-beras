import { DEFAULT_LOCALE, LOCALE_PREFIX, SUPPORTED_PREFIXES, localeFromPrefix } from "./constants";

/**
 * Build a locale-aware path.
 * - localePath("en", "/login")       → "/login"
 * - localePath("id", "/login")       → "/id-ID/login"
 * - localePath("id", "/")            → "/id-ID"
 */
export function localePath(locale, path = "/") {
    const prefix = LOCALE_PREFIX[locale] ?? "";
    if (!prefix) return path; // default locale — no prefix
    const cleanPath = path === "/" ? "" : path;
    return `/${prefix}${cleanPath}`;
}

/**
 * Strip the locale prefix from a pathname.
 * - stripLocalePrefix("/id-ID/login")  → "/login"
 * - stripLocalePrefix("/login")        → "/login"
 * - stripLocalePrefix("/id-ID")        → "/"
 */
export function stripLocalePrefix(pathname) {
    for (const prefix of SUPPORTED_PREFIXES) {
        if (pathname === `/${prefix}`) return "/";
        if (pathname.startsWith(`/${prefix}/`)) {
            return pathname.slice(`/${prefix}`.length);
        }
    }
    return pathname;
}

/**
 * Detect locale from a URL pathname.
 * - getLocaleFromPathname("/id-ID/login")  → "id"
 * - getLocaleFromPathname("/login")        → "en"
 */
export function getLocaleFromPathname(pathname) {
    for (const prefix of SUPPORTED_PREFIXES) {
        if (pathname === `/${prefix}` || pathname.startsWith(`/${prefix}/`)) {
            return localeFromPrefix(prefix);
        }
    }
    return DEFAULT_LOCALE;
}
