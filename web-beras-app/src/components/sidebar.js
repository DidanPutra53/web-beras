"use client";
import { useLazyLogoutQuery } from "@/lib/api/authAPI";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { LOCALES } from "@/lib/i18n/constants";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { localePath, stripLocalePrefix } from "@/lib/i18n/navigation";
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

// ─── Nav Item ─────────────────────────────────────────────
const NavItem = ({ href, iconName, children, onClick, locale }) => {
  const currentPath = usePathname();
  const strippedPath = stripLocalePrefix(currentPath);
  const isActive = strippedPath === href;
  const localizedHref = localePath(locale, href);

  return (
    <Link
      href={localizedHref}
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
        ${isActive
          ? "bg-secondary/20 text-secondary-foreground"
          : "text-muted-foreground hover:text-secondary-foreground hover:bg-secondary/10"
        }`}
    >
      <span className={`iconify ${iconName} w-5 h-5 shrink-0`} />
      {children}
    </Link>
  );
};

// ─── Sidebar ──────────────────────────────────────────────
export default function Sidebar({ isOpen, onClose }) {
  const { user } = useSelector((state) => state.auth);
  const router = useRouter();
  const pathname = usePathname();
  const [logout] = useLazyLogoutQuery();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const { locale, setLocale, t } = useLanguage();

  const logoutHandler = async () => {
    await logout();
    localStorage.removeItem("token");
    toast(t("sidebar.logoutSuccess"));
    router.push(localePath(locale, "/login"));
  };

  // Lock body scroll saat sidebar terbuka (mobile)
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close sidebar on nav click (mobile only)
  const handleNavClick = () => {
    if (onClose) onClose();
  };

  const handleLanguageChange = (nextLocale) => {
    setLocale(nextLocale);
  };

  return (
    <>
      {/* ─── Overlay (mobile only) ──────────── */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* ─── Sidebar Panel ─────────────────── */}
      <div
        className={`
          fixed top-0 left-0 z-50 w-64 h-dvh lg:h-screen bg-background border-r border-border flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:sticky lg:top-0 lg:z-auto
        `}
      >
        {/* ─── Brand / Logo ──────────────────── */}
        <div className="px-6 pt-8 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-secondary/30 flex items-center justify-center">
              <span className="iconify material-symbols--rice-bowl-rounded w-5 h-5 text-secondary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold text-secondary-foreground tracking-wide">
                Web Beras
              </h1>
              <p className="text-[10px] text-muted-foreground">
                {t("sidebar.tagline")}
              </p>
            </div>
          </div>
        </div>

        {/* ─── Separator ─────────────────────── */}
        <div className="mx-6 border-t border-border" />

        {/* ─── Navigation ────────────────────── */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
          <p className="px-4 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {t("sidebar.menu")}
          </p>
          <NavItem href="/" iconName="material-symbols--dashboard-outline-rounded" onClick={handleNavClick} locale={locale}>
            {t("sidebar.dashboard")}
          </NavItem>
          <NavItem href="/all-rice" iconName="material-symbols--archive-outline-rounded" onClick={handleNavClick} locale={locale}>
            {t("sidebar.allRice")}
          </NavItem>
          <NavItem href="/rice-types" iconName="material-symbols--box-outline-rounded" onClick={handleNavClick} locale={locale}>
            {t("sidebar.riceTypes")}
          </NavItem>
          <NavItem href="/calculator" iconName="material-symbols--calculate-outline-rounded" onClick={handleNavClick} locale={locale}>
            {t("sidebar.calculator")}
          </NavItem>
          {user?.role === "admin" && (
            <NavItem href="/user" iconName="material-symbols--supervised-user-circle-outline" onClick={handleNavClick} locale={locale}>
              {t("sidebar.users")}
            </NavItem>
          )}

          <p className="px-4 mt-6 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {t("sidebar.others")}
          </p>
          <NavItem href="/settings" iconName="material-symbols--settings-outline-rounded" onClick={handleNavClick} locale={locale}>
            {t("sidebar.settings")}
          </NavItem>

          <div className="px-4 mt-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
              {t("common.language")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleLanguageChange(LOCALES.ID)}
                className={`rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${locale === LOCALES.ID
                  ? "border-secondary bg-secondary/10 text-secondary-foreground"
                  : "border-border text-muted-foreground hover:text-secondary-foreground"
                  }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange(LOCALES.EN)}
                className={`rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${locale === LOCALES.EN
                  ? "border-secondary bg-secondary/10 text-secondary-foreground"
                  : "border-border text-muted-foreground hover:text-secondary-foreground"
                  }`}
              >
                EN
              </button>
            </div>
          </div>
        </nav>

        {/* ─── User / Logout ─────────────────── */}
        <div className="mx-4 border-t border-border" />
        <div className="px-4 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-secondary/30 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-secondary-foreground uppercase">
              {user?.username?.charAt(0) || "?"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-secondary-foreground truncate">
              {user?.username}
            </p>
            <p className="text-[10px] text-muted-foreground capitalize">{user?.role}</p>
          </div>
          <button
            onClick={() => setIsLogoutDialogOpen(true)}
            className="p-2 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
            title={t("sidebar.logout")}
          >
            <span className="iconify material-symbols--logout-rounded w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─── Logout Confirmation Dialog ────── */}
      <AlertDialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("sidebar.logoutConfirmTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "sidebar.logoutConfirmDescription",
                "Sesi kamu akan berakhir dan kamu harus login ulang untuk masuk kembali."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={logoutHandler}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600 text-white"
            >
              {t("sidebar.logout")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
