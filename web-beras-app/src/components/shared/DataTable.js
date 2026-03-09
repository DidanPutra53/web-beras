"use client";
import React, { useEffect } from "react";
import {
    flexRender,
    useReactTable,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
} from "@tanstack/react-table";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

export default function DataTable({
    columns,
    data,
    filterColumn,
    filterPlaceholder,
    actions,
    enableRowSelection = false,
    onSelectionChange,
}) {
    const [sorting, setSorting] = React.useState([]);
    const [columnFilters, setColumnFilters] = React.useState([]);
    const [rowSelection, setRowSelection] = React.useState({});
    const { t } = useLanguage();

    useEffect(() => {
        setRowSelection({});
    }, [data]);

    const tableColumns = React.useMemo(() => {
        if (!enableRowSelection) return columns;
        return [
            {
                id: "select",
                header: ({ table }) => (
                    <Checkbox
                        checked={table.getIsAllRowsSelected()}
                        onChange={(e) => table.toggleAllRowsSelected(e.target.checked)}
                        aria-label={t("common.selectAll")}
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        checked={row.getIsSelected()}
                        onChange={(e) => row.toggleSelected(e.target.checked)}
                        aria-label={t("common.selectRow")}
                    />
                ),
                enableSorting: false,
                enableHiding: false,
            },
            ...columns,
        ];
    }, [columns, enableRowSelection, t]);

    const table = useReactTable({
        data,
        columns: tableColumns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: { sorting, columnFilters, rowSelection },
        enableRowSelection,
    });

    useEffect(() => {
        if (onSelectionChange) {
            const selectedRows = table.getFilteredSelectedRowModel().rows;
            onSelectionChange(selectedRows);
        }
    }, [rowSelection, onSelectionChange, table]);

    return (
        <div className="my-4 sm:my-6 w-full p-3 sm:p-6 border rounded-xl">
            <div className="flex flex-col sm:flex-row gap-2 sm:justify-between sm:items-center py-2 sm:py-4">
                <Input
                    placeholder={filterPlaceholder || t("dataTable.filterPlaceholder")}
                    value={table.getColumn(filterColumn)?.getFilterValue() ?? ""}
                    onChange={(e) =>
                        table.getColumn(filterColumn)?.setFilterValue(e.target.value)
                    }
                    className="w-full sm:max-w-sm text-sm"
                />
                {actions}
            </div>
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                const canSort = header.column.getCanSort();
                                const sorted = header.column.getIsSorted();
                                return (
                                    <TableHead
                                        key={header.id}
                                        className={canSort ? "cursor-pointer select-none hover:text-secondary-foreground transition-colors" : ""}
                                        onClick={header.column.getToggleSortingHandler()}
                                    >
                                        <div className="flex items-center gap-1">
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                            {canSort && (
                                                <span className="inline-flex flex-col leading-none text-[10px]">
                                                    {sorted === "asc" ? (
                                                        <span className="text-primary">?</span>
                                                    ) : sorted === "desc" ? (
                                                        <span className="text-primary">?</span>
                                                    ) : (
                                                        <span className="opacity-30">?</span>
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    </TableHead>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows.length ? (
                        table.getRowModel().rows.map((row) => (
                            <TableRow key={row.id} className="border-b border-border/50" data-state={row.getIsSelected() && "selected"}>
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext()
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={tableColumns.length} className="h-32 text-center">
                                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                    <span className="iconify material-symbols--search-off-rounded w-6 h-6" />
                                    <span className="text-sm">{t("dataTable.empty")}</span>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            <div className="flex justify-end space-x-2 py-4">
                <Button
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                    className="text-white bg-primary text-secondary-foreground"
                >
                    {t("dataTable.previous")}
                </Button>
                <Button
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                    className="text-white bg-primary text-secondary-foreground"
                >
                    {t("dataTable.next")}
                </Button>
            </div>
            {enableRowSelection && table.getFilteredSelectedRowModel().rows.length > 0 && (
                <div className="flex-1 text-sm text-muted-foreground mt-2">
                    {table.getFilteredSelectedRowModel().rows.length} {t("dataTable.of")} {table.getFilteredRowModel().rows.length} {t("dataTable.selectedRowsSuffix")}.
                </div>
            )}
        </div>
    );
}

