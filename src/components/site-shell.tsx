import { ArrowDown, ArrowUp, Heart, Mail } from "lucide-react";
import Link from "next/link";
import { profile } from "@/content/profile";
import { Arrow } from "./arrow";
import { MobileNavigation } from "./mobile-navigation";

const navigation = [
  { label: "Journey", href: "/#journey" },
  { label: "Profile", href: "/#profile", footerLabel: "My profile" },
  { label: "Technical Skills", href: "/#technical-skills", footerLabel: "Technical skills" },
  { label: "My Work", href: "/work", footerLabel: "My work", footerHref: "/#my-work" },
  { label: "Contact me", href: "/#contact" },
];

export function SiteHeader() {
  return (
    <header className="frame site-header" id="top">
      <Link className="wordmark" href="/" aria-label="Apurva Bhavsar home">
        ab<span>.</span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {navigation.map(({ label, href }) => (
          <Link key={href} href={href} className={href === "/#contact" ? "button primary" : undefined}>
            {label}{href === "/work"}
          </Link>
        ))}
      </nav>
      <div className="mobile-controls">
        <Link href="/#contact" className="button primary">Contact me</Link>
        <MobileNavigation links={navigation} />
      </div>
    </header>
  );
}

export function ProfileLinks() {
  const links = profile.links.filter((link) => link.href !== null);
  if (!links.length) return null;

  return (
    <>
      {links.map(({ label, href }) => href && <a href={href} key={label}>{label}</a>)}
    </>
  );
}

export function SiteFooter() {
  const emailLink = `mailto:${profile.contact.email}`;

  return (
    <footer className="frame site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="wordmark footer-wordmark" href="/" aria-label="Apurva Bhavsar home">
            ab<span>.</span>
          </Link>
          <p className="footer-tagline">Stay curious. Keep building.</p>
          <p className="footer-description">A little corner of the internet, built with purpose.</p>
          <a className="footer-email-icon" href={emailLink} aria-label="Email Apurva Bhavsar">
            <Mail size={20} aria-hidden="true" />
          </a>
        </div>
        <nav className="footer-links" aria-labelledby="footer-navigation">
          <h2 className="eyebrow" id="footer-navigation">Navigation</h2>
          <ul>
            {navigation.map(({ label, href, footerLabel, footerHref }) => (
              <li key={href}><Link href={footerHref ?? href}>{footerLabel ?? label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav className="footer-links" aria-labelledby="footer-elsewhere">
          <h2 className="eyebrow" id="footer-elsewhere">Elsewhere</h2>
          <ul>
            {profile.links.map(({ label, href }) => href && (
              <li key={label}><a href={href}>{label}<Arrow /></a></li>
            ))}
            {profile.resume && (
              <li><a href={profile.resume}>Résumé <ArrowDown size={16} aria-hidden="true" /></a></li>
            )}
            <li><a href={emailLink}>Email</a></li>
          </ul>
        </nav>
      </div>
      <div className="footer-bottom">
        <div className="footer-credit">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <p className="footer-made-with">Made with <Heart size={14} aria-hidden="true" /><span className="sr-only">love</span></p>
        </div>
        <a className="footer-back-to-top" href="#top">
          Back to top <span><ArrowUp size={16} aria-hidden="true" /></span>
        </a>
      </div>
    </footer>
  );
}
