"use client";

import { useLanguage } from "@/lib/i18n/LanguageProvider";

const Maintenance = ({ onRetry }) => {
    const { t } = useLanguage();

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
            <div className="text-center max-w-md">
                <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-6">
                    <span className="iconify material-symbols--construction-rounded w-10 h-10 text-secondary" />
                </div>

                <h1 className="text-2xl font-bold text-secondary-foreground mb-2">
                    {t("maintenance.title")}
                </h1>
                <p className="text-muted-foreground text-sm mb-8">
                    {t(
                        "maintenance.description",
                        "Kami sedang melakukan pemeliharaan atau server sedang dalam perbaikan. Silakan coba beberapa saat lagi."
                    )}
                </p>

                <button
                    onClick={onRetry}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-secondary/20 text-secondary-foreground text-sm font-medium hover:bg-secondary/30 transition-colors"
                >
                    <span className="iconify material-symbols--refresh-rounded w-4 h-4" />
                    {t("common.retry")}
                </button>
            </div>
        </div>
    );
};

export default Maintenance;

