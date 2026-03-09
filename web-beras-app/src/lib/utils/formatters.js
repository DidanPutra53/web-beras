import { DEFAULT_LOCALE, getIntlLocale } from "@/lib/i18n/constants";

/**
 * Format angka ke format mata uang Rupiah (IDR)
 * @param {number} value
 * @param {"id"|"en"} locale
 * @returns {string} e.g. "Rp 650.000"
 */
export const formatCurrency = (value, locale = DEFAULT_LOCALE) =>
    new Intl.NumberFormat(getIntlLocale(locale), {
        style: "currency",
        currency: "IDR",
    }).format(value);

/**
 * Format tanggal ke format pendek sesuai locale aktif
 * @param {string|Date} value
 * @param {"id"|"en"} locale
 * @returns {string} e.g. "19 Feb 2026"
 */
export const formatDateShort = (value, locale = DEFAULT_LOCALE) =>
    new Date(value).toLocaleDateString(getIntlLocale(locale), {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

/**
 * Format tanggal ke locale string sesuai bahasa aktif
 * @param {string|Date} value
 * @param {"id"|"en"} locale
 * @returns {string} e.g. "19/02/2026"
 */
export const formatDateLocale = (value, locale = DEFAULT_LOCALE) =>
    new Date(value).toLocaleDateString(getIntlLocale(locale));

