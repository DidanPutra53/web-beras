"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES } from "./constants";
import { t as translateMessage } from "./index";
import { localePath, stripLocalePrefix } from "./navigation";

const LanguageContext = createContext({
  locale: DEFAULT_LOCALE,
  setLocale: () => { },
  t: (key, vars) => translateMessage(DEFAULT_LOCALE, key, vars),
});

const isSupportedLocale = (locale) =>
  locale === LOCALES.EN || locale === LOCALES.ID;

export function LanguageProvider({ children, initialLocale }) {
  const locale = isSupportedLocale(initialLocale) ? initialLocale : DEFAULT_LOCALE;
  const router = useRouter();
  const pathname = usePathname();

  const setLocale = useCallback(
    (nextLocale) => {
      if (!isSupportedLocale(nextLocale) || nextLocale === locale) return;

      // Strip current locale prefix to get the base page path, then navigate
      const basePath = stripLocalePrefix(pathname);
      const newPath = localePath(nextLocale, basePath);
      router.push(newPath);
    },
    [locale, pathname, router]
  );

  const t = useCallback(
    (key, vars) => translateMessage(locale, key, vars),
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
    }),
    [locale, setLocale, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
