import { ArrowDown, ArrowUp, Heart, Mail } from "lucide-react";
import Link from "next/link";
import { headerNavigation, sectionNavigation } from "@/content/navigation";
import { profile } from "@/content/profile";
import { Arrow } from "./arrow";
import { MobileNavigation } from "./mobile-navigation";

export function SiteHeader() {
  return (
    <header className="frame site-header">
      <Link className="wordmark" href="/" aria-label="Apurva Bhavsar home">
        ab<span>.</span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {headerNavigation.map(({ label, href }) => (
          <Link key={href} href={href} className={href === "/#contact" ? "button primary" : undefined}>
            {label}{href === "/work"}
          </Link>
        ))}
      </nav>
      <div className="mobile-controls">
        <Link href="/#contact" className="button primary">Contact me</Link>
        <MobileNavigation links={headerNavigation} />
      </div>
    </header>
  );
}

export function ProfileLinks() {
    const links = profile.links.filter((link) => link.href !== null);
    if (!links.length) return null;

    return (
        <div className="profile-links">
            {links.map(({ label, href, icon: Icon }) => (
                <a
                    key={label}
                    href={href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                >
                    <Icon size={32} />
                </a>
            ))}
        </div>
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
          {/*<a className="footer-email-icon" href={emailLink} aria-label="Email Apurva Bhavsar">*/}
          {/*  <Mail size={20} aria-hidden="true" />*/}
          {/*</a>*/}
        </div>
        <nav className="footer-links" aria-labelledby="footer-navigation">
          <h2 className="eyebrow" id="footer-navigation">Navigation</h2>
          <ul>
            {sectionNavigation.map(({ label, href }) => (
              <li key={href}><Link href={href}>{label}</Link></li>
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
