"use client";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useFetchBeras } from "@/hooks/useFetchBeras";
import { useFetchJenisBeras } from "@/hooks/useFetchJenisBeras";
import { formatCurrency } from "@/lib/utils/formatters";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

const getGreeting = (t) => {
    const hour = new Date().getHours();
    if (hour < 11) return t("dashboardHeader.greetingMorning");
    if (hour < 15) return t("dashboardHeader.greetingAfternoon");
    if (hour < 18) return t("dashboardHeader.greetingEvening");
    return t("dashboardHeader.greetingNight");
};

const getTimeValue = (value) => {
    const timestamp = new Date(value).getTime();
    return Number.isFinite(timestamp) ? timestamp : 0;
};

const compareBerasChronological = (a, b) => {
    const tanggalDiff = getTimeValue(a?.tanggal) - getTimeValue(b?.tanggal);
    if (tanggalDiff !== 0) return tanggalDiff;

    const createdAtDiff = getTimeValue(a?.createdAt) - getTimeValue(b?.createdAt);
    if (createdAtDiff !== 0) return createdAtDiff;

    return String(a?._id || "").localeCompare(String(b?._id || ""));
};

const DashboardHeader = ({ activeJenis }) => {
    const { user } = useSelector((state) => state.auth);
    const { locale, t } = useLanguage();
    const { fetchedData: berasData } = useFetchBeras();
    const { fetchedData: jenisBerasData } = useFetchJenisBeras();

    const stats = useMemo(() => {
        const allBeras = berasData?.semuaBeras || [];
        const allJenis = jenisBerasData?.JenisBeras || [];

        const filteredBeras = activeJenis
            ? allBeras.filter((item) => item.jenis_beras?.name === activeJenis)
            : allBeras;

        const totalData = filteredBeras.length;
        const totalJenis = allJenis.length;

        const avgHarga =
            totalData > 0
                ? filteredBeras.reduce((sum, item) => sum + (item.harga?.per_1_liter || 0), 0) / totalData
                : 0;

        let perubahanHarga = null;
        if (totalData >= 2) {
            const sorted = [...filteredBeras].sort(compareBerasChronological);
            const terbaru = sorted[sorted.length - 1]?.harga?.per_1_liter || 0;
            const sebelumnya = sorted[sorted.length - 2]?.harga?.per_1_liter || 0;
            perubahanHarga = terbaru - sebelumnya;
        }

        return { totalData, totalJenis, avgHarga, perubahanHarga };
    }, [berasData, jenisBerasData, activeJenis]);

    const cards = [
        {
            label: t("dashboardHeader.cardRiceTypes"),
            value: stats.totalJenis,
            icon: "material-symbols--category-outline-rounded",
        },
        {
            label: t("dashboardHeader.cardTotalData"),
            value: stats.totalData,
            icon: "material-symbols--database-outline",
        },
        {
            label: t("dashboardHeader.cardAveragePrice"),
            value: formatCurrency(stats.avgHarga, locale),
            icon: "material-symbols--bar-chart-rounded",
        },
        {
            label: t("dashboardHeader.cardLastChange"),
            value:
                stats.perubahanHarga !== null
                    ? `${stats.perubahanHarga >= 0 ? "+" : ""}${formatCurrency(stats.perubahanHarga, locale)}`
                    : "-",
            icon: "material-symbols--trending-up-rounded",
            color:
                stats.perubahanHarga === null
                    ? "text-muted-foreground"
                    : stats.perubahanHarga >= 0
                        ? "text-green-400"
                        : "text-red-400",
        },
    ];

    return (
        <div className="mb-4">
            <h1 className="text-2xl font-bold text-secondary-foreground">
                {getGreeting(t)}, {user?.username || t("dashboardHeader.defaultUser")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
                {t(
                    "dashboardHeader.subtitle",
                    "Pantau perkembangan harga beras terkini di dashboard Anda"
                )}
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="rounded-xl border border-border bg-background p-4 flex flex-col gap-2"
                    >
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <span className={`iconify ${card.icon} w-4 h-4`} />
                            <span className="text-xs font-medium">{card.label}</span>
                        </div>
                        <span
                            className={`text-lg font-bold ${card.color || "text-secondary-foreground"}`}
                        >
                            {card.value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DashboardHeader;

