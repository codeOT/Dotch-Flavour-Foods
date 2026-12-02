"use client";

import { AboutUsSection } from "@/components/home/AboutUsSection";
import { BlackFridaySection } from "@/components/home/BlackFridaySection";
import { ChristmasPromoSection } from "@/components/home/ChristmasPromoSection";
import { CateringCtaSection } from "@/components/home/CateringCtaSection";
import { FaqSection } from "@/components/home/FaqSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { MeetFounderSection } from "@/components/home/MeetFounderSection";
import { MenuSection } from "@/components/home/MenuSection";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { ProductCatalogSection } from "@/components/home/ProductCatalogSection";
import { SocialProofSection } from "@/components/home/SocialProofSection";
import type { PublicReview } from "@/lib/feedback-constants";

export function HomePageContent({ reviews }: { reviews: PublicReview[] }) {
  return (
    <div className="w-full min-w-0 overflow-x-clip">
      <HeroSection />
      <ChristmasPromoSection />
      <BlackFridaySection />
      <HowItWorksSection />
      <ProductCatalogSection />
      <MenuSection />
      <section className="overflow-x-clip bg-white py-12 sm:py-16">
        <div className="container-fluid min-w-0">
          <MeetFounderSection />
        </div>
      </section>
      <AboutUsSection />
      <SocialProofSection reviews={reviews} />
      <CateringCtaSection />
      <NewsletterSection />
      <FaqSection />
    </div>
  );
}
