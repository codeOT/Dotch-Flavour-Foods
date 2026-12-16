"use client";

import { useLayoutEffect, useRef } from "react";
import { MapPin } from "lucide-react";
import { holidayBreak, isHolidayBreakActive } from "@/lib/holiday-break";

export function PhysicalStoreBanner() {
  const bannerRef = useRef<HTMLDivElement>(null);
  const active = isHolidayBreakActive();

  useLayoutEffect(() => {
    const banner = bannerRef.current;
    if (!active || !banner) return;

    const setHeight = () => {
      document.documentElement.style.setProperty("--store-banner-h", `${banner.offsetHeight}px`);
    };

    setHeight();
    const observer = new ResizeObserver(setHeight);
    observer.observe(banner);

    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--store-banner-h");
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={bannerRef}
      className="fixed inset-x-0 top-16 z-40 bg-primary-dark text-white sm:top-20"
    >
      <div className="container-fluid flex items-start gap-2.5 py-2.5 sm:items-center">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary sm:mt-0" aria-hidden />
        <p className="text-sm leading-relaxed text-white/90">
          Buy Ready Soups at{" "}
          <a
            href={holidayBreak.mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white underline decoration-white/40 underline-offset-2 hover:decoration-white"
          >
            {holidayBreak.shopName}, {holidayBreak.address}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
