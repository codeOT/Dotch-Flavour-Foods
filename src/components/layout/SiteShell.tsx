"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { CartProvider } from "@/context/CartContext";
import { CartSidebar } from "@/components/cart/CartSidebar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PhysicalStoreBanner } from "@/components/layout/PhysicalStoreBanner";
import { PageTransition } from "@/components/motion/PageTransition";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { CookieConsentProvider } from "@/context/CookieConsentContext";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { BlackFridayPopup } from "@/components/home/BlackFridayPopup";
import { isHolidayBreakActive } from "@/lib/holiday-break";
const AUTH_PATHS = new Set(["/sign-in", "/sign-up", "/forgot-username"]);

type SiteShellProps = {
  children: React.ReactNode;
};

export function SiteShell({ children }: SiteShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAuthPage = AUTH_PATHS.has(pathname);
  const isAdminPage = pathname.startsWith("/admin");

  return (
    <AuthProvider>
      <CookieConsentProvider>
        <CartProvider>
          {isAuthPage || isAdminPage ? (
            <div className="min-h-screen overflow-x-clip">{children}</div>
          ) : (
            <div className="min-h-screen overflow-x-clip">
              <Header
                mobileOpen={mobileOpen}
                onToggleMobile={() => setMobileOpen((open) => !open)}
                onCloseMobile={() => setMobileOpen(false)}
              />
              <main
                className={`min-w-0 overflow-x-clip ${
                  isHolidayBreakActive()
                    ? "pt-[calc(4rem+var(--store-banner-h,3.25rem))] sm:pt-[calc(5rem+var(--store-banner-h,2.75rem))]"
                    : "pt-16 sm:pt-20"
                }`}
              >
                <PhysicalStoreBanner />
                <PageTransition>{children}</PageTransition>
              </main>
              <Footer />
              <CartSidebar />
              <BlackFridayPopup />
            </div>
          )}
          <CookieBanner />
        </CartProvider>
      </CookieConsentProvider>
    </AuthProvider>
  );
}
