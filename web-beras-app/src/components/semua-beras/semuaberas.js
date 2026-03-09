"use client";
import { useSelector } from "react-redux";
import React, { useMemo, useEffect, useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import DataTable from "@/components/shared/DataTable";
import { useFetchBeras } from "@/hooks/useFetchBeras";
import { useFetchJenisBeras } from "@/hooks/useFetchJenisBeras";
import { formatCurrency, formatDateLocale } from "@/lib/utils/formatters";
import { toast } from "sonner";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

const SemuaBeras = () => {
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin";
  const [isTambahDialogOpen, setIsTambahDialogOpen] = React.useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const { fetchedData, isLoading, deleteBeras, isDeleteLoading, refetchBeras } =
    useFetchBeras();
  const { locale, t } = useLanguage();

  const data = useMemo(
    () =>
      (fetchedData?.semuaBeras || []).map((item) => ({
        _id: item._id,
        date: item.tanggal,
        per_60_liter: item.harga.per_60_liter,
        per_1_liter: item.harga.per_1_liter,
        jenis_beras: item.jenis_beras.name,
        jenis_beras_id: item.jenis_beras._id,
      })),
    [fetchedData]
  );

  const columns = useMemo(
    () => [
      {
        accessorKey: "date",
        header: t("allRice.date"),
        cell: ({ row }) => <div>{formatDateLocale(row.getValue("date"), locale)}</div>,
      },
      {
        accessorKey: "jenis_beras",
        header: t("allRice.riceType"),
      },
      {
        accessorKey: "per_60_liter",
        header: t("allRice.price60"),
        cell: ({ row }) => (
          <div>{formatCurrency(row.getValue("per_60_liter"), locale)}</div>
        ),
      },
      {
        accessorKey: "per_1_liter",
        header: t("allRice.price1"),
        cell: ({ row }) => (
          <div>{formatCurrency(row.getValue("per_1_liter"), locale)}</div>
        ),
      },
      ...(isAdmin
        ? [
          {
            accessorKey: "actions",
            header: t("allRice.actions"),
            enableSorting: false,
            cell: ({ row }) => (
              <ActionsCell
                row={row}
                deleteBeras={deleteBeras}
                isDeleteLoading={isDeleteLoading}
                refetchBeras={refetchBeras}
              />
            ),
          },
        ]
        : []),
    ],
    [deleteBeras, isDeleteLoading, isAdmin, locale, refetchBeras, t]
  );

  if (isLoading) {
    return <div>{t("allRice.loading")}</div>;
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-secondary-foreground">
        {t("allRice.title")}
      </h1>
      <p className="text-sm text-muted-foreground mt-1">
        {t("allRice.subtitle")}
      </p>
      <DataTable
        columns={columns}
        data={data}
        filterColumn="jenis_beras"
        filterPlaceholder={t("allRice.filterPlaceholder")}
        actions={
          isAdmin && (
            <div className="flex items-center justify-between md:justify-end w-full gap-4 my-2">
              <Button
                onClick={() => setIsTambahDialogOpen(true)}
                className="text-white before:iconify material-symbols--add-circle-outline-rounded flex items-center gap-2 text-base text-secondary-foreground p-0 bg-transparent hover:bg-transparent"
              >
                {t("allRice.addButton")}
              </Button>
              {selectedRows.length > 0 && (
                <Button
                  variant="ghost"
                  onClick={() => setIsBulkDeleteDialogOpen(true)}
                  className="bg-transparent text-red-600 hover:bg-transparent hover:text-red-700 flex items-center gap-2 p-0 h-auto"
                >
                  <span className="iconify material-symbols--delete-outline-rounded w-5 h-5" />
                  {t("allRice.deleteSelected")} ({selectedRows.length})
                </Button>
              )}
            </div>
          )
        }
        enableRowSelection={isAdmin}
        onSelectionChange={setSelectedRows}
      />
      {isAdmin && (
        <Dialog open={isTambahDialogOpen} onOpenChange={setIsTambahDialogOpen}>
          {isTambahDialogOpen && (
            <TambahSemuaBerasDialog onOpenChange={setIsTambahDialogOpen} />
          )}
        </Dialog>
      )}

      <AlertDialog
        open={isBulkDeleteDialogOpen}
        onOpenChange={setIsBulkDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("allRice.bulkDeleteTitle", { count: selectedRows.length })}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("allRice.bulkDeleteDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBulkDeleting}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setIsBulkDeleting(true);
                try {
                  for (const row of selectedRows) {
                    await deleteBeras(row.original._id).unwrap();
                  }
                  await refetchBeras();
                  toast.success(t("allRice.deleteSuccess"));
                  setSelectedRows([]);
                  setIsBulkDeleteDialogOpen(false);
                } catch (err) {
                  toast.error(err?.data?.message || t("allRice.bulkDeletePartialFailed"));
                } finally {
                  setIsBulkDeleting(false);
                }
              }}
              disabled={isBulkDeleting}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600 text-white"
            >
              {isBulkDeleting ? t("allRice.deleting") : t("allRice.deleteAll")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

const ActionsCell = ({ row, deleteBeras, isDeleteLoading, refetchBeras }) => {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { t } = useLanguage();

  const handleDeleteClick = async () => {
    try {
      await deleteBeras(row.original._id).unwrap();
      refetchBeras();
      toast.success(t("allRice.deleteSuccess"));
      setIsDeleteDialogOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || t("allRice.deleteFailed"));
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost">{t("common.edit")}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setTimeout(() => setIsEditDialogOpen(true), 0)}>
            {t("common.edit")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setTimeout(() => setIsDeleteDialogOpen(true), 0)}
            className="text-red-600 focus:text-red-600 focus:bg-red-100"
          >
            {t("common.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <EditDialog row={row} onOpenChange={setIsEditDialogOpen} />
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("allRice.singleDeleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("allRice.singleDeleteDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleteLoading}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteClick}
              disabled={isDeleteLoading}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600 text-white"
            >
              {isDeleteLoading ? t("common.deleting") : t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

const TambahSemuaBerasDialog = ({ onOpenChange }) => {
  const { fetchedData } = useFetchJenisBeras();
  const { createBerasData, isCreateLoading, refetchBeras } = useFetchBeras();
  const [formData, setFormData] = React.useState({
    jenis_beras: "",
    per_60_liter: "",
    tanggal: "",
  });
  const { t } = useLanguage();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value) => {
    setFormData((prev) => ({ ...prev, jenis_beras: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.jenis_beras || !formData.per_60_liter || !formData.tanggal) {
      toast.error(t("allRice.validationRequired"));
      return;
    }

    const body = {
      tanggal: formData.tanggal,
      jenis_beras: formData.jenis_beras,
      harga: { per_60_liter: formData.per_60_liter },
    };

    try {
      await createBerasData(body).unwrap();
      refetchBeras();
      toast.success(t("allRice.createSuccess"));
      setFormData({ jenis_beras: "", per_60_liter: "", tanggal: "" });
      onOpenChange?.(false);
    } catch (err) {
      toast.error(err?.data?.message || t("allRice.createFailed"));
    }
  };

  return (
    <DialogContent className="sm:max-w-[642px]">
      <DialogHeader>
        <DialogTitle>{t("allRice.addDialogTitle")}</DialogTitle>
        <DialogDescription>
          {t("allRice.addDialogDescription")}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 py-4">
          <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
            <label htmlFor="jenis_beras" className="sm:text-right text-nowrap text-sm font-medium">
              {t("allRice.fieldRiceType")}
            </label>
            <Select
              onValueChange={handleSelectChange}
              value={formData.jenis_beras}
            >
              <SelectTrigger className="sm:col-span-3">
                <SelectValue placeholder={t("allRice.selectRiceType")} />
              </SelectTrigger>
              <SelectContent>
                {fetchedData?.JenisBeras?.map((jenis) => (
                  <SelectItem key={jenis._id} value={jenis.name}>
                    {jenis.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
            <label htmlFor="per_60_liter" className="sm:text-right text-nowrap text-sm font-medium">
              {t("allRice.fieldPrice60")}
            </label>
            <Input
              id="per_60_liter"
              name="per_60_liter"
              value={formData.per_60_liter}
              onChange={handleChange}
              className="sm:col-span-3"
              type="number"
            />
          </div>
          <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
            <label htmlFor="tanggal" className="sm:text-right text-nowrap text-sm font-medium">
              {t("allRice.fieldDate")}
            </label>
            <Input
              id="tanggal"
              name="tanggal"
              type="date"
              value={formData.tanggal}
              onChange={handleChange}
              className="sm:col-span-3"
            />
          </div>
        </div>
        <div className="flex sm:justify-end">
          <Button type="submit" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90" disabled={isCreateLoading}>
            {isCreateLoading ? t("allRice.saving") : t("common.save")}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
};

const EditDialog = ({ row, onOpenChange }) => {
  const berasId = row?.original._id;
  const { useDetailBeras, updateBerasData, isUpdateLoading, refetchBeras } = useFetchBeras();
  const { fetchedData } = useFetchJenisBeras();
  const { data: getDetailBeras } = useDetailBeras(berasId);
  const { t } = useLanguage();

  const [formData, setFormData] = React.useState({
    jenis_beras: "",
    jenis_beras_id: "",
    per_60_liter: "",
    tanggal: "",
  });

  useEffect(() => {
    if (getDetailBeras) {
      setFormData({
        jenis_beras: row?.original.jenis_beras,
        jenis_beras_id: row?.original.jenis_beras_id,
        per_60_liter: row?.original.per_60_liter,
        tanggal: row?.original.date
          ? new Date(row.original.date).toISOString().split("T")[0]
          : "",
      });
    }
  }, [getDetailBeras, row]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value) => {
    const selectedJenisBeras = fetchedData?.JenisBeras?.find(
      (jenis) => jenis.name === value
    );
    setFormData((prev) => ({
      ...prev,
      jenis_beras: value,
      jenis_beras_id: selectedJenisBeras?._id,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.jenis_beras || !formData.per_60_liter || !formData.tanggal) {
      toast.error(t("allRice.validationRequired"));
      return;
    }

    const body = {
      tanggal: formData.tanggal,
      jenis_beras: {
        _id: formData.jenis_beras_id,
        name: formData.jenis_beras,
      },
      harga: { per_60_liter: formData.per_60_liter },
    };

    try {
      await updateBerasData({ id: berasId, body }).unwrap();
      refetchBeras();
      toast.success(t("allRice.updateSuccess"));
      onOpenChange?.(false);
    } catch (err) {
      toast.error(err?.data?.message || t("allRice.updateFailed"));
    }
  };

  return (
    <DialogContent className="sm:max-w-[642px]">
      <DialogHeader>
        <DialogTitle>{t("allRice.editDialogTitle")}</DialogTitle>
        <DialogDescription>
          {t("allRice.editDialogDescription")}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 py-4">
          <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
            <label htmlFor="jenis_beras" className="sm:text-right text-nowrap text-sm font-medium">
              {t("allRice.fieldRiceType")}
            </label>
            <Select
              onValueChange={handleSelectChange}
              value={formData.jenis_beras}
            >
              <SelectTrigger className="sm:col-span-3">
                <SelectValue placeholder={t("allRice.selectRiceType")} />
              </SelectTrigger>
              <SelectContent>
                {fetchedData?.JenisBeras?.map((jenis) => (
                  <SelectItem key={jenis._id} value={jenis.name}>
                    {jenis.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
            <label
              htmlFor="harga_per_60_liter"
              className="sm:text-right text-nowrap text-sm font-medium"
            >
              {t("allRice.fieldPrice60")}
            </label>
            <Input
              id="per_60_liter"
              name="per_60_liter"
              value={formData.per_60_liter}
              onChange={handleChange}
              className="sm:col-span-3"
              type="number"
              required
            />
          </div>
          <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
            <label htmlFor="tanggal" className="sm:text-right text-nowrap text-sm font-medium">
              {t("allRice.fieldDate")}
            </label>
            <Input
              id="tanggal"
              name="tanggal"
              type="date"
              value={formData.tanggal}
              onChange={handleChange}
              className="sm:col-span-3"
              required
            />
          </div>
        </div>
        <div className="flex sm:justify-end">
          <Button type="submit" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90" disabled={isUpdateLoading}>
            {isUpdateLoading ? t("allRice.saving") : t("common.save")}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
};

export default SemuaBeras;

