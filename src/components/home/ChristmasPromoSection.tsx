"use client";

import Image from "next/image";
import { Gift, Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { christmasPromo, isChristmasPromoActive } from "@/lib/christmas-promo";
import { formatPrice } from "@/lib/site";

export function ChristmasPromoSection() {
  if (!isChristmasPromoActive()) return null;

  return (
    <section className="bg-[#f7f3ee] py-12 text-title sm:py-16">
      <div className="container-fluid grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
        <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-[1.75rem] bg-white shadow-[0_24px_60px_rgba(25,46,34,0.12)] lg:max-w-none">
          <Image
            src={christmasPromo.poster}
            alt={christmasPromo.posterAlt}
            width={900}
            height={1125}
            priority
            className="h-auto w-full object-contain"
            sizes="(max-width: 1024px) 100vw, 520px"
          />
        </div>

        <div className="min-w-0">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-secondary">
            {christmasPromo.dates}
          </p>
          <h2 className="mb-4 font-display text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.05] text-primary-dark">
            Christmas gift to a loved one
          </h2>
          <p className="mb-6 max-w-xl text-sm leading-relaxed text-title/75 sm:text-base">
            {christmasPromo.intro} {christmasPromo.line}
          </p>
          <div className="mb-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-primary/10 bg-white p-4">
              <Gift className="mb-3 h-5 w-5 text-secondary" />
              <p className="text-xs font-semibold uppercase tracking-widest text-primary/60">
                Individual tubs
              </p>
              <p className="mt-1 text-lg font-bold text-primary-dark">{formatPrice(25.99)}</p>
            </div>
            <div className="rounded-2xl border border-secondary/20 bg-white p-4">
              <Truck className="mb-3 h-5 w-5 text-secondary" />
              <p className="text-xs font-semibold uppercase tracking-widest text-primary/60">
                Five tubs
              </p>
              <p className="mt-1 text-lg font-bold text-primary-dark">Free delivery</p>
            </div>
          </div>
          <Button href={christmasPromo.path} className="!bg-secondary hover:!bg-orange">
            Shop the 5-soup bundle
          </Button>
        </div>
      </div>
    </section>
  );
}
