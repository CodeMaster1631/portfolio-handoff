import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";
import { TechnicalToolkit } from "./main-components/technical-toolkit/technical-toolkit";
import { SelectedWork } from "@/components/selected-work";
import { profile } from "@/content/profile";
import { getSiteUrl } from "@/lib/site-config";
import Hero from "./main-components/hero/hero";
import Journey from "./main-components/journey/journey";
import MyProfile from "./main-components/my-profile/my-profile";

export const metadata: Metadata = {
  alternates: getSiteUrl() ? { canonical: "/" } : undefined,
};

export default function HomePage() {

  return (
    <div className="frame home">
      
      <Hero />
      
      <Journey />
      
      <MyProfile />

      <TechnicalToolkit leetCodeUrl={profile.links.find(({ label }) => label === "LeetCode")?.href} />

      <SelectedWork />

      <ContactSection />

    </div>
  );
}
