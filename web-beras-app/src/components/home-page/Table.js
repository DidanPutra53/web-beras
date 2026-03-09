import React, { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import EmptyState from "@/components/shared/EmptyState";
import { useFetchBeras } from "@/hooks/useFetchBeras";
import { formatCurrency, formatDateShort } from "@/lib/utils/formatters";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

export default function TableComponent() {
  const { fetchedData, isLoading } = useFetchBeras();
  const { locale, t } = useLanguage();

  const sortedData = useMemo(() => {
    if (!fetchedData?.semuaBeras) {
      return [];
    }

    return [...fetchedData.semuaBeras]
      .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
      .slice(0, 5);
  }, [fetchedData]);

  const hasRows = sortedData.length > 0;

  return (
    <div className="rounded-xl border-2 p-2">
      <Table className="table-auto w-auto text-secondary-foreground">
        <TableCaption className="text-base text-secondary-foreground">
          {isLoading
            ? t("dashboardTable.captionLoading")
            : hasRows
              ? t("dashboardTable.captionHasData")
              : t("dashboardTable.captionNoData")}
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>{t("dashboardTable.headerDate")}</TableHead>
            <TableHead>{t("dashboardTable.headerType")}</TableHead>
            <TableHead>{t("dashboardTable.headerPrice60")}</TableHead>
            <TableHead>{t("dashboardTable.headerPrice1")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={4} className="h-40 text-center text-sm text-muted-foreground">
                {t("dashboardTable.loadingBody")}
              </TableCell>
            </TableRow>
          ) : hasRows ? (
            sortedData.map((item) => (
              <TableRow key={item._id}>
                <TableCell className="font-medium">{formatDateShort(item.tanggal, locale)}</TableCell>
                <TableCell>{item.jenis_beras.name}</TableCell>
                <TableCell>{formatCurrency(item.harga.per_60_liter, locale)}</TableCell>
                <TableCell>{formatCurrency(item.harga.per_1_liter, locale)}</TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="h-44 p-2">
                <div className="rounded-md border border-dashed">
                  <EmptyState
                    icon="material-symbols--table-view-outline-rounded"
                    title={t("dashboardTable.emptyTitle")}
                    description={t(
                      "dashboardTable.emptyDescription",
                      "Tabel akan menampilkan 5 data terbaru setelah data beras ditambahkan."
                    )}
                    className="py-8"
                    iconWrapperClassName="h-12 w-12"
                    iconClassName="h-6 w-6"
                  />
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

