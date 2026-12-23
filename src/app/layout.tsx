import { Suspense } from "react";
import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import { LanguageProvider } from "@/components/language-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://sahihihomes.co.tz"
  ),
  title: {
    default:
      "Sahihi Homes — Verified Real Estate Marketplace for Zanzibar",
    template: "%s | Sahihi Homes (Zanzibar)",
  },
  description:
    "High-trust property marketplace for Zanzibar (Paje, Nungwi, Stone Town, Jambiani, Fumba, Pemba). Title deeds, Sheha letters, survey plans, and optional 4K drone media.",
  alternates: {
    canonical: "https://sahihihomes.co.tz",
    languages: {
      "en-TZ": "https://sahihihomes.co.tz",
      "sw-TZ": "https://sahihihomes.co.tz",
      "en-US": "https://sahihihomes.com",
      "x-default": "https://sahihihomes.com",
    },
  },
  openGraph: {
    type: "website",
    siteName: "Sahihi Homes",
    title:
      "Sahihi Homes — Audited Land, Villas & Commercial Property in Zanzibar & Tanzania",
    description:
      "Solve the property trust deficit with Direct Verified listings (Title Deed, Sheha Letter, Registered Survey Plan & 4K Drone Media).",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-slate-900 font-sans">
        <LanguageProvider>
          <TooltipProvider>
            <Suspense
              fallback={
                <header className="sticky top-0 z-40 h-16 border-b border-[#E6E0D6] bg-white/95" />
              }
            >
              <SiteHeader />
            </Suspense>
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <Toaster richColors closeButton position="bottom-right" />
          </TooltipProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
