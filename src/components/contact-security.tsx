import Image from "next/image";
import cloudflareLogo from "devicon/icons/cloudflare/cloudflare-original.svg";

function TurnstileLegalLinks() {
  return (
    <>
      <a href="https://www.cloudflare.com/turnstile-privacy-policy/" target="_blank" rel="noreferrer">Privacy</a>
      <a href="https://www.cloudflare.com/website-terms/" target="_blank" rel="noreferrer">Terms</a>
    </>
  );
}

export function CloudflareAttribution() {
  return (
    <div className="contact-security-attribution">
      <Image src={cloudflareLogo} alt="" width={18} height={18} />
      <span>Verification by Cloudflare</span>
      <TurnstileLegalLinks />
    </div>
  );
}
