"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useLoginMutation } from "@/lib/api/authAPI";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { localePath } from "@/lib/i18n/navigation";
import Image from "next/image";

export default function Home() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading, error }] = useLoginMutation();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { locale, t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (error) {
      toast(error?.data?.message);
    }
    if (isAuthenticated) {
      toast(t("login.loginSuccess"));
      router.push(localePath(locale, "/"));
    }
  }, [error, isAuthenticated, router, locale]);

  const submitHandler = (e) => {
    e.preventDefault();
    const loginData = {
      username,
      password,
    };
    login(loginData);
  };

  return (
    <div className="bg-background min-h-[100dvh] flex items-start sm:items-center justify-center pt-[18vh] sm:pt-0 pb-10 sm:pb-0 px-6">
      <div className="text-secondary-foreground flex flex-col gap-5 sm:gap-10 w-full max-w-[360px] sm:max-w-[400px] md:max-w-[420px]">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-sm border border-border/50">
              <Image
                src="/rice_icon_2.webp"
                alt="Web Beras Logo"
                width={96}
                height={96}
                className="w-24 h-24 object-contain"
                priority
              />
            </div>
          </div>
          <h1 className="text-3xl xs:text-4xl font-extrabold p-1">{t("login.welcome")}</h1>
          <h2 className="text-sm xs:text-base font-medium p-1">
            {t("login.subtitle")}
          </h2>
        </div>

        <form onSubmit={submitHandler}>
          <div className="flex flex-col">
            <div className="flex flex-col gap-5 sm:gap-8">
              <div>
                <Label htmlFor="username">{t("common.username")}</Label>
                <Input
                  id="username"
                  className="mt-2 bg-input rounded-radius text-primary"
                  type="text"
                  placeholder={t("login.usernamePlaceholder")}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="password">{t("common.password")}</Label>
                <div className="relative mt-2">
                  <Input
                    id="password"
                    className="bg-input rounded-radius text-primary pr-10"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("login.passwordPlaceholder")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-0 bottom-0 flex items-center text-muted-foreground hover:text-secondary transition-colors"
                    aria-label={t("common.password")}
                  >
                    <span
                      className={`iconify w-4 h-4 ${showPassword ? "material-symbols--visibility-off-outline-rounded" : "material-symbols--visibility-outline-rounded"}`}
                    />
                  </button>
                </div>
              </div>
            </div>
            <Button
              className="bg-secondary hover:bg-secondary text-secondary-foreground w-full mt-6 sm:mt-8 text-center rounded-radius p-2 text-base font-semibold"
              disabled={isLoading}
            >
              {isLoading ? t("common.loading") : t("login.submit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

