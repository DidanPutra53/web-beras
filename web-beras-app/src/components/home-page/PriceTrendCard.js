import React, { useMemo, useEffect } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import EmptyState from "@/components/shared/EmptyState";
import { useFetchBeras } from "@/hooks/useFetchBeras";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { getIntlLocale } from "@/lib/i18n/constants";

function formatRupiah(value, intlLocale) {
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercentage(value, intlLocale) {
  return new Intl.NumberFormat(intlLocale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDateLabel(value, intlLocale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString(intlLocale, {
    month: "short",
    day: "numeric",
  });
}

function formatDateTooltip(value, intlLocale, t) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return t("priceTrend.unavailable");
  }

  return date.toLocaleDateString(intlLocale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getTimeValue(value) {
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function compareChartPointChronological(a, b) {
  const dateDiff = getTimeValue(a?.date) - getTimeValue(b?.date);
  if (dateDiff !== 0) return dateDiff;

  const createdAtDiff = getTimeValue(a?.createdAt) - getTimeValue(b?.createdAt);
  if (createdAtDiff !== 0) return createdAtDiff;

  return String(a?.id || "").localeCompare(String(b?.id || ""));
}

export default function PriceTrendCard({
  title,
  dataKey,
  color,
  yAxisDomain,
  color_dot,
  chartConfig,
  activeJenis,
  onJenisChange,
}) {
  const { fetchedData, isLoading } = useFetchBeras();
  const { locale, t } = useLanguage();
  const intlLocale = getIntlLocale(locale);

  const dataBeras = fetchedData?.semuaBeras || [];

  const chartData = useMemo(
    () =>
      dataBeras
        .map((item) => ({
          id: item?._id || "",
          date: item?.tanggal,
          createdAt: item?.createdAt,
          per_60_liter: Number(item?.harga?.per_60_liter ?? 0),
          per_1_liter: Number(item?.harga?.per_1_liter ?? 0),
          jenis_beras: item?.jenis_beras?.name || "",
        }))
        .filter((item) => item.jenis_beras),
    [dataBeras]
  );

  const uniqueJenisBeras = useMemo(() => {
    const jenisSet = new Set(chartData.map((item) => item.jenis_beras));
    return Array.from(jenisSet);
  }, [chartData]);

  const effectiveJenis = useMemo(() => {
    if (activeJenis && uniqueJenisBeras.includes(activeJenis)) {
      return activeJenis;
    }

    return uniqueJenisBeras[0] || "";
  }, [activeJenis, uniqueJenisBeras]);

  useEffect(() => {
    if (
      uniqueJenisBeras.length > 0 &&
      effectiveJenis &&
      effectiveJenis !== activeJenis &&
      onJenisChange
    ) {
      onJenisChange(effectiveJenis);
    }
  }, [uniqueJenisBeras, effectiveJenis, activeJenis, onJenisChange]);

  const filteredData = useMemo(() => {
    return chartData
      .filter((item) => item.jenis_beras === effectiveJenis)
      .sort(compareChartPointChronological);
  }, [chartData, effectiveJenis]);

  const hasAnyData = chartData.length > 0;
  const hasSelectedData = filteredData.length > 0;

  const autoYDomain = useMemo(() => {
    if (filteredData.length === 0) {
      return [0, 1];
    }

    const values = filteredData
      .map((item) => Number(item[dataKey]))
      .filter((value) => Number.isFinite(value));

    if (!values.length) {
      return [0, 1];
    }

    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = (max - min) * 0.15 || max * 0.05 || 1;

    return [Math.max(0, Math.floor(min - padding)), Math.ceil(max + padding)];
  }, [filteredData, dataKey]);

  const computedYDomain = yAxisDomain || autoYDomain;

  const trendInfo = useMemo(() => {
    if (filteredData.length < 2) {
      return {
        status: "insufficient",
        trend: 0,
        trendPercentage: 0,
      };
    }

    const previous = Number(filteredData[filteredData.length - 2]?.[dataKey] ?? 0);
    const current = Number(filteredData[filteredData.length - 1]?.[dataKey] ?? 0);

    if (!Number.isFinite(previous) || !Number.isFinite(current)) {
      return {
        status: "insufficient",
        trend: 0,
        trendPercentage: 0,
      };
    }

    const diff = current - previous;

    if (diff === 0) {
      return {
        status: "flat",
        trend: 0,
        trendPercentage: 0,
      };
    }

    const trendPercentage = previous !== 0 ? (Math.abs(diff) / Math.abs(previous)) * 100 : 0;

    return {
      status: diff > 0 ? "up" : "down",
      trend: Math.abs(diff),
      trendPercentage,
    };
  }, [filteredData, dataKey]);

  const selectedJenisLabel = hasAnyData
    ? effectiveJenis
    : t("priceTrend.unavailable");

  return (
    <Card className="w-full md:w-1/2 text-secondary-foreground bg-transparent">
      <CardHeader className="flex flex-col items-stretch space-y-0 border-b p-0 sm:flex-row bg-transparent">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          <CardTitle className="text-secondary-foreground">{title}</CardTitle>
          <CardDescription className="text-secondary-foreground">
            {`${t("priceTrend.selectedType")}: ${selectedJenisLabel}`}
          </CardDescription>
        </div>
      </CardHeader>

      <div className="flex flex-wrap gap-2 p-3 justify-center border-b">
        {uniqueJenisBeras.length > 0 ? (
          uniqueJenisBeras.map((jenis) => (
            <button
              key={jenis}
              data-active={effectiveJenis === jenis}
              className="rounded-full border bg-transparent px-6 py-2 font-semibold data-[active=true]:bg-muted/50"
              onClick={() => onJenisChange && onJenisChange(jenis)}
            >
              <span className="text-xs text-secondary-foreground">{jenis}</span>
            </button>
          ))
        ) : (
          <div className="rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
            {t("priceTrend.typeUnavailable")}
          </div>
        )}
      </div>

      <CardContent className="px-2 sm:p-6 bg-transparent">
        {isLoading ? (
          <div className="flex h-[250px] items-center justify-center rounded-md border border-dashed">
            <span className="text-sm text-muted-foreground">{t("priceTrend.loadingPrices")}</span>
          </div>
        ) : !hasAnyData ? (
          <div className="h-[250px] rounded-md border border-dashed">
            <EmptyState
              icon="material-symbols--inventory-2-outline-rounded"
              title={t("priceTrend.noRiceDataTitle")}
              description={t(
                "priceTrend.noRiceDataDescription",
                "Tambahkan data beras agar grafik tren harga dapat ditampilkan."
              )}
              className="h-full py-8"
              iconWrapperClassName="h-12 w-12"
              iconClassName="h-6 w-6"
            />
          </div>
        ) : !hasSelectedData ? (
          <div className="h-[250px] rounded-md border border-dashed">
            <EmptyState
              icon="material-symbols--search-off-rounded"
              title={t("priceTrend.noSelectedTypeTitle")}
              description={t(
                "priceTrend.noSelectedTypeDescription",
                "Pilih jenis beras lain atau tambahkan data harga untuk jenis ini."
              )}
              className="h-full py-8"
              iconWrapperClassName="h-12 w-12"
              iconClassName="h-6 w-6"
            />
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full bg-transparent"
          >
            <LineChart key={effectiveJenis} data={filteredData} margin={{ left: 12, right: 12 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => formatDateLabel(value, intlLocale)}
              />
              <YAxis
                tickFormatter={(value) => value.toLocaleString(intlLocale)}
                domain={computedYDomain}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    className="w-[170px] text-secondary-foreground"
                    labelFormatter={(value) => formatDateTooltip(value, intlLocale, t)}
                  />
                }
              />
              <Line
                dataKey={dataKey}
                type="monotone"
                stroke={color}
                strokeWidth={2}
                dot={color_dot}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>

      <CardFooter className="flex-col items-start gap-2 text-sm">
        {isLoading ? (
          <div className="font-medium leading-none">{t("priceTrend.loadingTrend")}</div>
        ) : !hasAnyData ? (
          <>
            <div className="font-medium leading-none">{t("priceTrend.noTrend")}</div>
            <div className="leading-none text-muted-foreground">
              {t(
                "priceTrend.noTrendDescription",
                "Dashboard akan otomatis terisi setelah data beras ditambahkan."
              )}
            </div>
          </>
        ) : trendInfo.status === "insufficient" ? (
          <>
            <div className="font-medium leading-none">{t("priceTrend.insufficientTrend")}</div>
            <div className="leading-none text-muted-foreground">
              {t(
                "priceTrend.insufficientTrendDescription",
                "Minimal dibutuhkan dua data harga untuk jenis beras yang dipilih."
              )}
            </div>
          </>
        ) : trendInfo.status === "flat" ? (
          <>
            <div className="font-medium leading-none">{t("priceTrend.flatTrend")}</div>
            <div className="leading-none text-muted-foreground">
              {t("priceTrend.flatTrendDescription")}
            </div>
          </>
        ) : trendInfo.status === "up" ? (
          <>
            <div className="flex gap-2 font-medium leading-none">
              {t("priceTrend.priceUp")} {formatPercentage(trendInfo.trendPercentage, intlLocale)}% ({formatRupiah(trendInfo.trend, intlLocale)})
              <span className="iconify material-symbols--trending-up-rounded h-4 w-4 text-green-500" />
            </div>
            <div className="leading-none text-muted-foreground">
              {t(
                "priceTrend.trendBasedOnTwoRecords",
                "Menampilkan perubahan berdasarkan dua data terakhir."
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex gap-2 font-medium leading-none">
              {t("priceTrend.priceDown")} {formatPercentage(trendInfo.trendPercentage, intlLocale)}% ({formatRupiah(trendInfo.trend, intlLocale)})
              <span className="iconify material-symbols--trending-down-rounded h-4 w-4 text-red-500" />
            </div>
            <div className="leading-none text-muted-foreground">
              {t(
                "priceTrend.trendBasedOnTwoRecords",
                "Menampilkan perubahan berdasarkan dua data terakhir."
              )}
            </div>
          </>
        )}
      </CardFooter>
    </Card>
  );
}

