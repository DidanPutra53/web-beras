"use client";
import React, { Suspense, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Loading from "@/components/Loading";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

const PriceTrendCard = dynamic(
  () => import("@/components/home-page/PriceTrendCard"),
  { loading: () => <Loading />, ssr: false }
);
const TableComponent = dynamic(
  () => import("@/components/home-page/Table"),
  { loading: () => <Loading />, ssr: false }
);
const PieChartComponent = dynamic(
  () => import("@/components/home-page/PieChart"),
  { loading: () => <Loading />, ssr: false }
);
const DashboardHeader = dynamic(
  () => import("@/components/home-page/DashboardHeader"),
  { loading: () => <Loading />, ssr: false }
);

export default function Home() {
  const [activeJenis, setActiveJenis] = useState("");
  const { t } = useLanguage();

  const chartConfig = useMemo(
    () => ({
      per_60_liter: {
        label: t("priceTrend.titlePer60"),
        color: "hsl(var(--chart-1))",
      },
      per_1_liter: {
        label: t("priceTrend.titlePer1"),
        color: "hsl(var(--chart-2))",
      },
    }),
    [t]
  );

  return (
    <>
      <Suspense fallback={<Loading />}>
        <DashboardHeader activeJenis={activeJenis} />
      </Suspense>
      <div className="flex flex-col my-2">
        <div className="flex flex-col md:flex-row gap-2">
          <Suspense fallback={<Loading />}>
            <PriceTrendCard
              title={t("priceTrend.titlePer60")}
              dataKey="per_60_liter"
              color={chartConfig.per_60_liter.color}
              color_dot={{ fill: chartConfig.per_60_liter.color }}
              chartConfig={chartConfig}
              activeJenis={activeJenis}
              onJenisChange={setActiveJenis}
            />
            <PriceTrendCard
              title={t("priceTrend.titlePer1")}
              dataKey="per_1_liter"
              color={chartConfig.per_1_liter.color}
              color_dot={{ fill: chartConfig.per_1_liter.color }}
              chartConfig={chartConfig}
              activeJenis={activeJenis}
              onJenisChange={setActiveJenis}
            />
          </Suspense>
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-2 my-2">
        <Suspense fallback={<Loading />}>
          <TableComponent />
        </Suspense>
        <Suspense fallback={<Loading />}>
          <PieChartComponent />
        </Suspense>
      </div>
    </>
  );
}

