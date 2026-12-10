import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import { FloatingNavigation } from "@/components/floating-navigation";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { StickyHeader } from "@/components/sticky-header";
import { profile } from "@/content/profile";
import { homeDescription, homeTitle } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-config";
import { themeInitialization } from "@/lib/theme";
import "./globals.css";

const siteUrl = getSiteUrl();
const mainContentId = "main-content";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: homeTitle, template: `%s · ${profile.name}` },
  description: homeDescription,
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitialization }} />
        <a href={`#${mainContentId}`} className="skip-link">Skip to content</a>
        <StickyHeader><SiteHeader /></StickyHeader>
        <main id={mainContentId} tabIndex={-1}>{children}</main>
        <SiteFooter />
        <FloatingNavigation />
      </body>
    </html>
  );
}
