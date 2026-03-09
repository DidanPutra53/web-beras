"use client";
import { useSelector } from "react-redux";
import React, { useMemo, useState } from "react";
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
import { useFetchJenisBeras } from "@/hooks/useFetchJenisBeras";
import { toast } from "sonner";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

const JenisBeras = () => {
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin";
  const [isTambahDialogOpen, setIsTambahDialogOpen] = React.useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const { fetchedData, isLoading, deleteJenisBerasData, isDeleteLoading, refetchJenisBeras } =
    useFetchJenisBeras();
  const { t } = useLanguage();

  const data = useMemo(
    () =>
      (fetchedData?.JenisBeras || []).map((item) => ({
        _id: item._id,
        jenis_beras: item.name,
      })),
    [fetchedData]
  );

  const columns = useMemo(
    () => [
      {
        accessorKey: "jenis_beras",
        header: t("riceTypes.fieldName"),
      },
      ...(isAdmin
        ? [
          {
            accessorKey: "actions",
            header: t("riceTypes.actions"),
            cell: ({ row }) => (
              <ActionsCell
                row={row}
                deleteJenisBeras={deleteJenisBerasData}
                isDeleteLoading={isDeleteLoading}
                refetchJenisBeras={refetchJenisBeras}
              />
            ),
          },
        ]
        : []),
    ],
    [deleteJenisBerasData, isDeleteLoading, isAdmin, refetchJenisBeras, t]
  );

  if (isLoading) {
    return <div>{t("riceTypes.loading")}</div>;
  }

  return (
    <>
      <h1 className="text-2xl font-bold">{t("riceTypes.title")}</h1>
      <p className="text-sm text-muted-foreground mt-1">
        {t("riceTypes.subtitle")}
      </p>
      <DataTable
        columns={columns}
        data={data}
        filterColumn="jenis_beras"
        filterPlaceholder={t("riceTypes.filterPlaceholder")}
        actions={
          isAdmin && (
            <div className="flex items-center justify-between md:justify-end w-full gap-4">
              <Button
                onClick={() => setIsTambahDialogOpen(true)}
                className="text-white before:iconify material-symbols--add-circle-outline-rounded flex items-center gap-2 text-base text-secondary-foreground p-0 bg-transparent hover:bg-transparent"
              >
                {t("riceTypes.addButton")}
              </Button>
              {selectedRows.length > 0 && (
                <Button
                  variant="ghost"
                  onClick={() => setIsBulkDeleteDialogOpen(true)}
                  className="bg-transparent text-red-600 hover:bg-transparent hover:text-red-700 flex items-center gap-2 p-0 h-auto"
                >
                  <span className="iconify material-symbols--delete-outline-rounded w-5 h-5" />
                  {t("riceTypes.deleteSelected")} ({selectedRows.length})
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
            <TambahJenisBerasDialog onOpenChange={setIsTambahDialogOpen} />
          )}
        </Dialog>
      )}

      <AlertDialog
        open={isBulkDeleteDialogOpen}
        onOpenChange={setIsBulkDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("riceTypes.bulkDeleteTitle", { count: selectedRows.length })}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("riceTypes.bulkDeleteDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBulkDeleting}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setIsBulkDeleting(true);
                try {
                  for (const row of selectedRows) {
                    await deleteJenisBerasData(row.original._id).unwrap();
                  }
                  await refetchJenisBeras();
                  toast.success(t("riceTypes.deleteSuccess"));
                  setSelectedRows([]);
                  setIsBulkDeleteDialogOpen(false);
                } catch (err) {
                  toast.error(err?.data?.message || t("riceTypes.deleteFailed"));
                } finally {
                  setIsBulkDeleting(false);
                }
              }}
              disabled={isBulkDeleting}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600 text-white"
            >
              {isBulkDeleting ? t("riceTypes.deleting") : t("riceTypes.deleteAll")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

const ActionsCell = ({ row, deleteJenisBeras, isDeleteLoading, refetchJenisBeras }) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { t } = useLanguage();

  const handleDeleteClick = async () => {
    try {
      await deleteJenisBeras(row.original._id).unwrap();
      refetchJenisBeras();
      toast.success(t("riceTypes.deleteSuccess"));
      setIsDeleteDialogOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || t("riceTypes.deleteFailed"));
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost">{t("common.edit")}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            onClick={() => setTimeout(() => setIsDeleteDialogOpen(true), 0)}
            className="text-red-600 focus:text-red-600 focus:bg-red-100"
          >
            {t("common.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("riceTypes.singleDeleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("riceTypes.singleDeleteDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleteLoading}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteClick}
              disabled={isDeleteLoading}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600 text-white"
            >
              {isDeleteLoading ? t("riceTypes.deleting") : t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

const TambahJenisBerasDialog = ({ onOpenChange }) => {
  const { createJenisBerasData, isCreateLoading, refetchJenisBeras } = useFetchJenisBeras();
  const [formData, setFormData] = React.useState({ name: "" });
  const { t } = useLanguage();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error(t("riceTypes.validationRequired"));
      return;
    }

    try {
      await createJenisBerasData(formData).unwrap();
      refetchJenisBeras();
      toast.success(t("riceTypes.createSuccess"));
      setFormData({ name: "" });
      onOpenChange(false);
    } catch (err) {
      toast.error(err?.data?.message || t("riceTypes.createFailed"));
    }
  };

  return (
    <DialogContent className="sm:max-w-[642px]">
      <DialogHeader>
        <DialogTitle>{t("riceTypes.addDialogTitle")}</DialogTitle>
        <DialogDescription>
          {t("riceTypes.addDialogDescription")}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 py-4">
          <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
            <label htmlFor="name" className="sm:text-right text-nowrap text-sm font-medium">
              {t("riceTypes.fieldName")}
            </label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="sm:col-span-3"
            />
          </div>
        </div>
        <div className="flex sm:justify-end">
          <Button type="submit" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90" disabled={isCreateLoading}>
            {isCreateLoading ? t("riceTypes.saving") : t("common.save")}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
};

export default JenisBeras;

