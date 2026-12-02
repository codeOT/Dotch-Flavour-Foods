"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { footerLinks } from "@/lib/navigation";
import { isBlackFridayActive } from "@/lib/black-friday";
import { isChristmasPromoActive } from "@/lib/christmas-promo";
import { siteConfig } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/Stagger";
import { NewsletterSignup } from "@/components/forms/NewsletterSignup";
import { HalalBadge } from "@/components/ui/HalalIcon";
import { useCookieConsent } from "@/context/CookieConsentContext";

const contactItems = [
  {
    icon: Phone,
    label: "Call us",
    value: siteConfig.contact.phone,
    href: `tel:${siteConfig.contact.phone.replace(/\s/g, "")}`,
  },
  {
    icon: Mail,
    label: "Email",
    value: siteConfig.contact.email,
    href: `mailto:${siteConfig.contact.email}`,
  },
  {
    icon: MapPin,
    label: "Location",
    value: siteConfig.contact.address,
  },
];

export function Footer() {
  const { openSettings } = useCookieConsent();

  return (
    <footer className="relative overflow-hidden bg-primary-dark text-white">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-secondary via-cream to-secondary" />

      <motion.div
        className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-secondary/10 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-cream/5 blur-3xl"
        animate={{ x: [0, -25, 0], y: [0, -15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="container-fluid relative z-10 min-w-0 py-14 sm:py-20">
        <div className="mb-12 grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand column */}
          <Reveal className="lg:col-span-5">
            <Link href="/" className="mb-5 inline-block">
              <Image
                src="/assets/images/dotchbg.png"
                alt="Dotch Flavour Foods logo"
                width={320}
                height={56}
                className="h-11 w-auto brightness-0 invert"
              />
            </Link>
            <p className="mb-4 max-w-sm text-sm leading-relaxed text-white/75">
              Authentic Nigerian flavours, thoughtfully prepared. Ready-to-eat soups, sauces, and
              stews — slow-cooked with care, ready in minutes.
            </p>
            <HalalBadge className="mb-6" size={40} />

            <div className="space-y-3">
              {contactItems.map((item) => (
                <div key={item.label} className="flex items-start gap-3 text-sm">
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                      {item.label}
                    </p>
                    {item.href ? (
                      <a href={item.href} className="text-white/85 transition hover:text-secondary">
                        {item.value}
                      </a>
                    ) : (
                      <p className="text-white/85">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Links columns */}
          <StaggerContainer className="grid gap-8 sm:grid-cols-2 lg:col-span-4">
            <StaggerItem>
              <h5 className="mb-4 text-sm font-semibold uppercase tracking-wider text-secondary">
                Explore
              </h5>
              <ul className="space-y-2.5 text-sm">
                {footerLinks.ourLinks.map((link) => {
                  if (link.label === "Black Friday" && !isBlackFridayActive()) {
                    if (!isChristmasPromoActive()) return null;
                    return (
                      <li key="christmas-gift">
                        <Link
                          href="/ready-to-eat-soups#bundles"
                          className="text-white/75 transition hover:translate-x-1 hover:text-white"
                        >
                          Christmas Gift
                        </Link>
                      </li>
                    );
                  }
                  return (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-white/75 transition hover:translate-x-1 hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </StaggerItem>
            <StaggerItem>
              <h5 className="mb-4 text-sm font-semibold uppercase tracking-wider text-secondary">
                Support
              </h5>
              <ul className="space-y-2.5 text-sm">
                {footerLinks.helpCenter.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-white/75 transition hover:translate-x-1 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
               
              </ul>
            </StaggerItem>
          </StaggerContainer>

          {/* Newsletter */}
          <Reveal className="lg:col-span-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-6">
              <h5 className="mb-2 text-base font-semibold">Stay in the loop</h5>
              <p className="mb-4 text-xs text-white/60">
                Launch updates, offers, and experience news — with clear opt-in consent.
              </p>
              <NewsletterSignup variant="dark" />
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
            <p>© {new Date().getFullYear()} Dotch Flavour Foods. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link href="/policies" className="transition hover:text-secondary">
                Policies
              </Link>
              <button
                type="button"
                onClick={openSettings}
                className="text-left transition hover:text-secondary"
              >
                Cookie Settings
              </button>
              <p>
                Made with 🫶 by{" "}
                <a
                  href="https://new-portfolio-chi-wheat.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 transition hover:text-secondary"
                >
                  CodeOT
                </a>
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
