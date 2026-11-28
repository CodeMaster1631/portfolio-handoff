import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/dm-sans";
import { FloatingNavigation } from "@/components/floating-navigation";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { StickyHeader } from "@/components/sticky-header";
import { profile } from "@/content/profile";
import { designStyle } from "@/lib/design-style";
import { getSiteUrl } from "@/lib/site-config";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: `${profile.name} · Technology Portfolio`, template: `%s · ${profile.name}` },
  description: profile.introduction,
  icons: { icon: "/icon.svg" },
  openGraph: { type: "website", siteName: `${profile.name} · Technology Portfolio` },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" style={designStyle}>
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <StickyHeader><SiteHeader /></StickyHeader>
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteFooter />
        <FloatingNavigation />
      </body>
    </html>
  );
}
