import { NextResponse } from "next/server";

// Supported URL prefixes for non-default locales
const SUPPORTED_PREFIXES = ["id-ID"];

/**
 * Middleware for URL-based i18n routing.
 *
 * Route mapping:
 *   /id-ID/*  → locale "id",  rewritten to /id/*
 *   /*        → locale "en",  rewritten to /en/*
 *
 * The [locale] dynamic segment in app/ receives "en" or "id".
 */
export function middleware(request) {
    const { pathname } = request.nextUrl;

    // Check if the URL has a supported locale prefix (e.g. /id-ID)
    for (const prefix of SUPPORTED_PREFIXES) {
        if (pathname === `/${prefix}` || pathname.startsWith(`/${prefix}/`)) {
            // Map prefix → internal locale code
            const internalLocale = prefix === "id-ID" ? "id" : "en";
            const rest = pathname === `/${prefix}` ? "" : pathname.slice(`/${prefix}`.length);
            const url = request.nextUrl.clone();
            url.pathname = `/${internalLocale}${rest}`;
            return NextResponse.rewrite(url);
        }
    }

    // No prefix → default locale (en)
    const url = request.nextUrl.clone();
    url.pathname = `/en${pathname}`;
    return NextResponse.rewrite(url);
}

export const config = {
    matcher: [
        /*
         * Match all paths EXCEPT:
         * - _next (Next.js internals)
         * - api (API routes & rewrites)
         * - Static files with extensions
         */
        "/((?!_next|api|.*\\..*).*)",
    ],
};
