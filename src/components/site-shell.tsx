import Link from "next/link";
import { profile } from "@/content/profile";
import { MobileNavigation } from "./mobile-navigation";

const navigation = [
  { label: "Journey", href: "/#journey" },
  { label: "Profile", href: "/#profile" },
  { label: "Technical Skills", href: "/#technical-skills" },
  { label: "My Work", href: "/work" },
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
  return (
    <footer className="frame site-footer">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ProfileLinks />
        <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}
