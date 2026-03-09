import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import ClientLayout from "@/components/ClientLayout";
import { Toaster } from "@/components/ui/sonner";

export function generateStaticParams() {
    return [{ locale: "en" }, { locale: "id" }];
}

export default async function LocaleLayout({ children, params }) {
    const { locale } = await params;

    return (
        <LanguageProvider initialLocale={locale}>
            <ClientLayout>{children}</ClientLayout>
            <Toaster richColors />
        </LanguageProvider>
    );
}
