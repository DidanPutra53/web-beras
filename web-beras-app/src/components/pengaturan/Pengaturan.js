"use client";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdatePasswordMutation } from "@/lib/api/userAPI";
import { toast } from "sonner";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

const Pengaturan = () => {
    const { user } = useSelector((state) => state.auth);
    const { t } = useLanguage();

    return (
        <>
            <h1 className="text-2xl font-bold text-secondary-foreground">
                {t("settings.title")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
                {t("settings.subtitle")}
            </p>

            <div className="mt-8 grid gap-8 max-w-2xl">
                <section className="rounded-xl border border-border bg-background p-6">
                    <h2 className="text-lg font-semibold text-secondary-foreground mb-4">
                        {t("settings.profileTitle")}
                    </h2>
                    <div className="grid gap-4">
                        <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-1 sm:gap-4">
                            <span className="text-sm text-muted-foreground sm:text-right font-medium sm:font-normal">
                                {t("common.username")}
                            </span>
                            <span className="sm:col-span-3 text-sm font-medium">
                                {user?.username}
                            </span>
                        </div>
                        <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-1 sm:gap-4">
                            <span className="text-sm text-muted-foreground sm:text-right font-medium sm:font-normal">
                                {t("common.role")}
                            </span>
                            <span className="sm:col-span-3">
                                <span
                                    className={`px-2 py-1 rounded-full text-xs font-semibold ${user?.role === "admin"
                                        ? "bg-yellow-500/20 text-yellow-400"
                                        : "bg-blue-500/20 text-blue-400"
                                        }`}
                                >
                                    {user?.role}
                                </span>
                            </span>
                        </div>
                    </div>
                </section>

                <UbahPasswordForm />
            </div>
        </>
    );
};

const UbahPasswordForm = () => {
    const [updatePassword, { isLoading }] = useUpdatePasswordMutation();
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });
    const [formData, setFormData] = useState({
        currentPassword: "",
        password: "",
        confirmPassword: "",
    });
    const { t } = useLanguage();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const toggleShow = (field) => {
        setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.currentPassword || !formData.password || !formData.confirmPassword) {
            toast.error(t("settings.validationRequired"));
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error(t("settings.passwordMismatch"));
            return;
        }

        if (formData.password.length < 6) {
            toast.error(t("settings.passwordMinLength"));
            return;
        }

        try {
            await updatePassword({
                currentPassword: formData.currentPassword,
                password: formData.password,
            }).unwrap();
            toast.success(t("settings.updateSuccess"));
            setFormData({ currentPassword: "", password: "", confirmPassword: "" });
        } catch (err) {
            toast.error(err?.data?.message || t("settings.updateFailed"));
        }
    };

    return (
        <section className="rounded-xl border border-border bg-background p-6">
            <h2 className="text-lg font-semibold text-secondary-foreground mb-4">
                {t("settings.changePasswordTitle")}
            </h2>
            <form onSubmit={handleSubmit}>
                <div className="grid gap-4">
                    <PasswordField
                        label={t("settings.currentPassword")}
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        show={showPasswords.current}
                        onToggle={() => toggleShow("current")}
                    />
                    <PasswordField
                        label={t("settings.newPassword")}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        show={showPasswords.new}
                        onToggle={() => toggleShow("new")}
                    />
                    <PasswordField
                        label={t("settings.confirmPassword")}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        show={showPasswords.confirm}
                        onToggle={() => toggleShow("confirm")}
                    />
                </div>
                <div className="flex sm:justify-end mt-6">
                    <Button type="submit" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90" disabled={isLoading}>
                        {isLoading ? t("settings.saving") : t("settings.submit")}
                    </Button>
                </div>
            </form>
        </section>
    );
};

const PasswordField = ({ label, name, value, onChange, show, onToggle }) => (
    <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
        <label htmlFor={name} className="text-sm sm:text-right text-nowrap font-medium sm:font-normal">
            {label}
        </label>
        <div className="sm:col-span-3 relative">
            <Input
                id={name}
                name={name}
                type={show ? "text" : "password"}
                value={value}
                onChange={onChange}
                className="pr-10"
            />
            <button
                type="button"
                onClick={onToggle}
                className="absolute right-3 top-0 bottom-0 flex items-center text-muted-foreground hover:text-foreground transition-colors"
            >
                <span
                    className={`iconify w-4 h-4 ${show
                        ? "material-symbols--visibility-off-outline-rounded"
                        : "material-symbols--visibility-outline-rounded"
                        }`}
                />
            </button>
        </div>
    </div>
);

export default Pengaturan;

