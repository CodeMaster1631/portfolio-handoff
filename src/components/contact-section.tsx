import { Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { ProfileLinks } from "@/components/site-shell";
import { profile } from "@/content/profile";
import { getContactConfig } from "@/lib/contact-delivery";
import { getContactProtectionConfig } from "@/lib/contact-protection";

export function ContactSection() {
  const { email, location } = profile.contact;
  const turnstileSiteKey = getContactConfig() ? getContactProtectionConfig()?.siteKey : undefined;

  return (
    <section className="home-section" id="contact" aria-labelledby="contact-title">
      <div className="contact-grid">
        <div className="contact-copy">
          <header>
            <p className="contact-eyebrow">Let’s connect</p>
            <h2 className="section-title" id="contact-title">Contact me<span>.</span></h2>
          </header>
          <p className="section-intro">
            Have something in mind? Whether it’s an opportunity, a collaboration, or just a hello, I’d love to hear from you.
          </p>
          <div className="contact-direct">
            <h3>Reach me directly</h3>
            <address className="contact-details">
              <a href={`mailto:${email}`}><Mail size={19} aria-hidden="true" />{email}</a>
              <p><MapPin size={19} aria-hidden="true" />{location}</p>
            </address>
            <div className="inline-links"><ProfileLinks /></div>
          </div>
        </div>
        <ContactForm turnstileSiteKey={turnstileSiteKey} email={email} />
      </div>
    </section>
  );
}
