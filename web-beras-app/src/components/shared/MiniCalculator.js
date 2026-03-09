"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { getIntlLocale } from "@/lib/i18n/constants";

const parseNumber = (value) => {
  if (value === "") return null;
  const normalized = value.replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

const formatRupiah = (value, intlLocale) =>
  new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 2,
  }).format(value);

export default function MiniCalculator({ className }) {
  const [pricePer60LiterInput, setPricePer60LiterInput] = useState("");
  const { locale, t } = useLanguage();
  const intlLocale = getIntlLocale(locale);

  const calculation = useMemo(() => {
    const pricePer60Liter = parseNumber(pricePer60LiterInput);
    if (pricePer60Liter === null || pricePer60Liter < 0) {
      return {
        pricePerLiter: "-",
        pricePer60Liter: "-",
      };
    }

    const pricePerLiter = pricePer60Liter / 60;
    return {
      pricePerLiter: formatRupiah(pricePerLiter, intlLocale),
      pricePer60Liter: formatRupiah(pricePer60Liter, intlLocale),
    };
  }, [pricePer60LiterInput, intlLocale]);

  return (
    <Card className={cn("mt-4 border-border/60 bg-background shadow-none", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{t("miniCalculator.title")}</CardTitle>
        <CardDescription>
          {t("miniCalculator.description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto] md:items-end">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">{t("miniCalculator.inputLabel")}</p>
            <Input
              type="number"
              value={pricePer60LiterInput}
              onChange={(e) => setPricePer60LiterInput(e.target.value)}
              placeholder={t("miniCalculator.inputPlaceholder")}
              inputMode="decimal"
              min="0"
              step="0.01"
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setPricePer60LiterInput("");
            }}
            className="justify-self-start md:justify-self-end"
          >
            {t("common.reset")}
          </Button>
        </div>
        <div className="mt-4 rounded-md border border-border/60 bg-muted/20 px-3 py-3">
          <p className="text-xs text-muted-foreground">{t("miniCalculator.resultPerLiter")}</p>
          <p className="text-lg font-semibold text-secondary-foreground">
            {calculation.pricePerLiter}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{t("miniCalculator.resultPer60")}</p>
          <p className="text-lg font-semibold text-secondary-foreground">
            {calculation.pricePer60Liter}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

