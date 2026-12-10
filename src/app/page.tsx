import { ContactSection } from "@/components/contact-section";
import { JsonLd } from "@/components/json-ld";
import { TechnicalToolkit } from "./main-components/technical-toolkit/technical-toolkit";
import { SelectedWork } from "@/components/selected-work";
import { profile } from "@/content/profile";
import { getPageMetadata, homeDescription, siteName } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-config";
import Hero from "./main-components/hero/hero";
import Journey from "./main-components/journey/journey";
import MyProfile from "./main-components/my-profile/my-profile";

export const metadata = getPageMetadata({ path: "/", description: homeDescription });

const origin = getSiteUrl();
const homeStructuredData = origin && {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: siteName, url: origin.href },
    {
      "@type": "ProfilePage",
      url: origin.href,
      mainEntity: {
        "@type": "Person",
        name: profile.name,
        description: profile.introduction,
        image: new URL(profile.portrait.src, origin).href,
        sameAs: profile.links.flatMap(({ href }) => href ? [href] : []),
      },
    },
  ],
};

export default function HomePage() {

  return (
    <div className="frame home">
      {homeStructuredData && <JsonLd data={homeStructuredData} />}
      
      <Hero />
      
      <Journey />
      
      <MyProfile />

      <TechnicalToolkit leetCodeUrl={profile.links.find(({ label }) => label === "LeetCode")?.href} />

      <SelectedWork />

      <ContactSection />

    </div>
  );
}
