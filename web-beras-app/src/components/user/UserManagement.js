"use client";
import React, { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";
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
import { useFetchUsers } from "@/hooks/useFetchUsers";
import { toast } from "sonner";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

const UserManagement = () => {
    const [isTambahDialogOpen, setIsTambahDialogOpen] = useState(false);
    const { fetchedData, isError, error, isLoading, deleteUserData, isDeleteLoading } =
        useFetchUsers();
    const { t } = useLanguage();

    const data = useMemo(
        () =>
            (fetchedData?.users || []).map((item) => ({
                _id: item._id,
                username: item.username,
                role: item.role,
            })),
        [fetchedData]
    );

    const columns = useMemo(
        () => [
            {
                accessorKey: "username",
                header: t("common.username"),
            },
            {
                accessorKey: "role",
                header: t("common.role"),
                cell: ({ row }) => (
                    <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${row.getValue("role") === "admin"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-blue-500/20 text-blue-400"
                            }`}
                    >
                        {row.getValue("role")}
                    </span>
                ),
            },
            {
                accessorKey: "actions",
                header: t("userManagement.actions"),
                cell: ({ row }) => (
                    <ActionsCell
                        row={row}
                        deleteUser={deleteUserData}
                        isDeleteLoading={isDeleteLoading}
                    />
                ),
            },
        ],
        [deleteUserData, isDeleteLoading, t]
    );

    if (isError) {
        return (
            <div className="text-red-500 before:iconify material-symbols--info-outline-rounded text-lg flex items-center gap-2">
                {error?.data?.message || t("userManagement.loadFailed")}
            </div>
        );
    }

    if (isLoading || !fetchedData) {
        return <div>{t("userManagement.loading")}</div>;
    }

    return (
        <>
            <h1 className="text-2xl font-bold text-secondary-foreground">
                {t("userManagement.title")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
                {t("userManagement.subtitle")}
            </p>
            <DataTable
                columns={columns}
                data={data}
                filterColumn="username"
                filterPlaceholder={t("userManagement.filterPlaceholder")}
                actions={
                    <Button
                        onClick={() => setIsTambahDialogOpen(true)}
                        className="text-white before:iconify material-symbols--add-circle-outline-rounded flex items-center gap-2 text-base text-secondary-foreground my-2"
                    >
                        {t("userManagement.addButton")}
                    </Button>
                }
            />
            <Dialog open={isTambahDialogOpen} onOpenChange={setIsTambahDialogOpen}>
                {isTambahDialogOpen && (
                    <TambahUserDialog onOpenChange={setIsTambahDialogOpen} />
                )}
            </Dialog>
        </>
    );
};

const ActionsCell = ({ row, deleteUser, isDeleteLoading }) => {
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const { t } = useLanguage();

    const isAdmin = row.original.role === "admin";

    const handleDeleteClick = async () => {
        try {
            await deleteUser(row.original._id).unwrap();
            toast.success(t("userManagement.deleteSuccess"));
            setIsDeleteDialogOpen(false);
        } catch (err) {
            toast.error(err?.data?.message || t("userManagement.deleteFailed"));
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
                        onClick={() => setTimeout(() => setIsEditDialogOpen(true), 0)}
                    >
                        {t("common.edit")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => setTimeout(() => setIsDeleteDialogOpen(true), 0)}
                        className="text-red-600 focus:text-red-600 focus:bg-red-100"
                        disabled={isAdmin}
                    >
                        {t("common.delete")}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <EditUserDialog row={row} onOpenChange={setIsEditDialogOpen} />
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{t("userManagement.deleteDialogTitle")}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {t("userManagement.deleteDialogDescriptionPrefix")} <strong>{row.original.username}</strong> {t("userManagement.deleteDialogDescriptionSuffix")}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleteLoading}>
                            {t("common.cancel")}
                        </AlertDialogCancel>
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

const TambahUserDialog = ({ onOpenChange }) => {
    const { createUserData, isCreateLoading } = useFetchUsers();
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });
    const { t } = useLanguage();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.username || !formData.password) {
            toast.error(t("userManagement.validationRequired"));
            return;
        }

        try {
            await createUserData(formData).unwrap();
            toast.success(t("userManagement.createSuccess"));
            setFormData({ username: "", password: "" });
            onOpenChange(false);
        } catch (err) {
            toast.error(err?.data?.message || t("userManagement.createFailed"));
        }
    };

    return (
        <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
                <DialogTitle>{t("userManagement.addDialogTitle")}</DialogTitle>
                <DialogDescription>
                    {t(
                        "userManagement.addDialogDescription",
                        "Masukkan data pengguna baru. Klik simpan setelah selesai."
                    )}
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                    <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                        <label htmlFor="username" className="sm:text-right text-nowrap text-sm font-medium">
                            {t("common.username")}
                        </label>
                        <Input
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className="sm:col-span-3"
                        />
                    </div>
                    <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                        <label htmlFor="password" className="sm:text-right text-nowrap text-sm font-medium">
                            {t("common.password")}
                        </label>
                        <div className="sm:col-span-3 relative">
                            <Input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={handleChange}
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 top-0 bottom-0 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                                aria-label={t("common.password")}
                            >
                                <span
                                    className={`iconify w-4 h-4 ${showPassword ? "material-symbols--visibility-off-outline-rounded" : "material-symbols--visibility-outline-rounded"}`}
                                />
                            </button>
                        </div>
                    </div>
                </div>
                <div className="flex sm:justify-end">
                    <Button type="submit" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90" disabled={isCreateLoading}>
                        {isCreateLoading ? t("userManagement.saving") : t("common.save")}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
};

const EditUserDialog = ({ row, onOpenChange }) => {
    const { updateUserData, isUpdateLoading } = useFetchUsers();
    const [formData, setFormData] = useState({
        username: "",
        role: "",
    });
    const { t } = useLanguage();

    useEffect(() => {
        if (row) {
            setFormData({
                username: row.original.username,
                role: row.original.role,
            });
        }
    }, [row]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleRoleChange = (value) => {
        setFormData((prev) => ({ ...prev, role: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.username || !formData.role) {
            toast.error(t("userManagement.validationRequired"));
            return;
        }

        try {
            await updateUserData({
                id: row.original._id,
                body: formData,
            }).unwrap();
            toast.success(t("userManagement.updateSuccess"));
            onOpenChange(false);
        } catch (err) {
            toast.error(err?.data?.message || t("userManagement.updateFailed"));
        }
    };

    return (
        <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
                <DialogTitle>{t("userManagement.editDialogTitle")}</DialogTitle>
                <DialogDescription>
                    {t(
                        "userManagement.editDialogDescription",
                        "Ubah data pengguna. Klik simpan setelah selesai."
                    )}
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                    <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                        <label htmlFor="username" className="sm:text-right text-nowrap text-sm font-medium">
                            {t("common.username")}
                        </label>
                        <Input
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className="sm:col-span-3"
                        />
                    </div>
                    <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                        <label htmlFor="role" className="sm:text-right text-nowrap text-sm font-medium">
                            {t("common.role")}
                        </label>
                        <Select onValueChange={handleRoleChange} value={formData.role}>
                            <SelectTrigger className="sm:col-span-3">
                                <SelectValue placeholder={t("userManagement.selectRole")} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="admin">{t("userManagement.admin")}</SelectItem>
                                <SelectItem value="user">{t("userManagement.user")}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="flex sm:justify-end">
                    <Button type="submit" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90" disabled={isUpdateLoading}>
                        {isUpdateLoading ? t("userManagement.saving") : t("common.save")}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
};

export default UserManagement;

