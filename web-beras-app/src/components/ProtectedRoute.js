"use client";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar from "./sidebar";
import usePersistentLogin from "@/lib/features/persistentLogin";
import { useGetMeQuery, userApi } from "@/lib/api/userAPI";
import { setIsAuthenticated, setUser } from "@/lib/features/userSlice";
import { toast } from "sonner";
import Loading from "./Loading";
import Maintenance from "./Maintenance";
import PageTransition from "./shared/PageTransition";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { localePath, stripLocalePrefix } from "@/lib/i18n/navigation";

const ProtectedRoute = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isServerDown, setIsServerDown] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { locale, t } = useLanguage();

  const { error: userError } = useGetMeQuery(undefined, {
    pollingInterval: 30000,
    skip: !isAuthenticated,
  });

  const dispatch = useDispatch();

  usePersistentLogin();

  useEffect(() => {
    if (userError && userError.status === 401) {
      toast.error(t("protectedRoute.sessionTakenOver"));
      dispatch(setIsAuthenticated(false));
      dispatch(setUser(null));
      dispatch(userApi.util.resetApiState());
      router.push(localePath(locale, "/login"));
    }
  }, [userError, dispatch, router, locale]);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      setIsServerDown(false);
      return;
    }

    const checkServer = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/web-beras/health`, {
          method: "GET",
          signal: AbortSignal.timeout(3000),
        });
        if (res.ok) {
          setIsServerDown(false);
        } else {
          setIsServerDown(true);
        }
      } catch {
        setIsServerDown(true);
      }
    };
    checkServer();
  }, []);

  useEffect(() => {
    if (!loading) {
      setIsCheckingAuth(false);
    }
  }, [loading]);

  useEffect(() => {
    const basePath = stripLocalePrefix(pathname);
    if (!isCheckingAuth && !isAuthenticated && !isServerDown && basePath !== "/login") {
      router.push(localePath(locale, "/login"));
    }
  }, [isAuthenticated, pathname, isCheckingAuth, isServerDown, router, locale]);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  if (isServerDown) {
    return (
      <Maintenance
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (isCheckingAuth || loading) {
    return <Loading />;
  }

  const basePath = stripLocalePrefix(pathname);
  if (basePath === "/login") {
    return children;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="z-30 flex items-center gap-3 px-4 py-3 bg-background/80 backdrop-blur-md border-b border-border lg:hidden">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 rounded-lg text-secondary-foreground hover:bg-secondary/10 transition-colors"
            aria-label={t("protectedRoute.openMenu")}
          >
            <span className="iconify material-symbols--menu-rounded w-6 h-6" />
          </button>
          <span className="text-sm font-semibold text-secondary-foreground">Web Beras</span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          <PageTransition>
            {children}
          </PageTransition>
        </div>
      </main>
    </div>
  );
};

export default ProtectedRoute;
