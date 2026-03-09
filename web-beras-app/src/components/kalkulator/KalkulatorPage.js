"use client";

import MiniCalculator from "@/components/shared/MiniCalculator";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

export default function KalkulatorPage() {
  const { t } = useLanguage();

  return (
    <>
      <h1 className="text-2xl font-bold text-secondary-foreground">{t("calculatorPage.title")}</h1>
      <p className="text-sm text-muted-foreground mt-1">
        {t("calculatorPage.subtitle")}
      </p>
      <MiniCalculator />
    </>
  );
}

