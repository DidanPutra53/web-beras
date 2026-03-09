import React, { useMemo } from "react";
import { Pie, PieChart, Cell, Label } from "recharts";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import EmptyState from "@/components/shared/EmptyState";
import { useFetchJenisBeras } from "@/hooks/useFetchJenisBeras";
import { WheatOff } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

const defaultColors = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-6))",
];

export default function PieChartComponent() {
  const { fetchedData, isLoading } = useFetchJenisBeras();
  const { t } = useLanguage();

  const jenisBerasData = fetchedData?.JenisBeras || [];
  const hasJenisData = jenisBerasData.length > 0;

  const chartConfig = useMemo(
    () =>
      jenisBerasData.reduce((acc, item, index) => {
        acc[item.name] = {
          label: item.name,
          color: defaultColors[index % defaultColors.length],
        };
        return acc;
      }, {}),
    [jenisBerasData]
  );

  const pieData = useMemo(
    () =>
      jenisBerasData.map((item) => ({
        name: item.name,
        value: 1,
      })),
    [jenisBerasData]
  );

  const totalData = pieData.reduce((acc, item) => acc + item.value, 0);

  return (
    <Card className="flex w-full flex-col justify-evenly bg-transparent md:flex-1 md:flex-row">
      <CardHeader className="flex flex-col items-center justify-center text-secondary-foreground">
        <CardTitle>{t("pieChart.title")}</CardTitle>
        <CardDescription>{t("pieChart.description")}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 items-center justify-center pb-6">
        {isLoading ? (
          <div className="flex h-[300px] w-full items-center justify-center rounded-md border border-dashed">
            <span className="text-sm text-muted-foreground">{t("pieChart.loading")}</span>
          </div>
        ) : !hasJenisData ? (
          <div className="w-full rounded-md border border-dashed">
            <EmptyState
              iconComponent={WheatOff}
              title={t("pieChart.noDataTitle")}
              description={t(
                "pieChart.noDataDescription",
                "Tambahkan data jenis beras agar distribusi pada pie chart bisa ditampilkan."
              )}
              className="py-12"
              iconWrapperClassName="h-12 w-12"
              iconClassName="h-6 w-6"
            />
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[300px] w-full"
          >
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                strokeWidth={5}
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={`cell-${entry.name}-${index}`}
                    fill={chartConfig[entry.name]?.color || "#000"}
                  />
                ))}
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-foreground text-3xl font-bold"
                          >
                            {totalData}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 24}
                            className="fill-muted-foreground"
                          >
                            {t("pieChart.centerLabel")}
                          </tspan>
                        </text>
                      );
                    }

                    return null;
                  }}
                />
              </Pie>
              <ChartLegend
                content={<ChartLegendContent nameKey="name" />}
                className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
              />
            </PieChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

