"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function PageTransition({ children }) {
    const pathname = usePathname();
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        setIsAnimating(true);
        const timer = setTimeout(() => setIsAnimating(false), 300);
        return () => clearTimeout(timer);
    }, [pathname]);

    return (
        <div
            key={pathname}
            className={isAnimating ? "page-transition" : ""}
            style={{ minHeight: "100%" }}
        >
            {children}
        </div>
    );
}
