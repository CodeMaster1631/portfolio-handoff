"use client";

import Image from "next/image";
import { LoaderCircle, Shield, ShieldCheck, ShieldX } from "lucide-react";
import cloudflareLogo from "devicon/icons/cloudflare/cloudflare-original.svg";
import type { ReactNode } from "react";
import type { VerificationState } from "./contact-turnstile";

const securityLabels = {
  verifying: { text: "Running security check…", Icon: LoaderCircle, spins: true },
  verified: { text: "Security check completed", Icon: ShieldCheck, spins: false },
  refreshing: { text: "Refreshing security check…", Icon: LoaderCircle, spins: true },
  interaction: { text: "Complete the security check below", Icon: Shield, spins: false },
  failed: { text: "Security check failed", Icon: ShieldX, spins: false },
};

export function CloudflareAttribution({ verified = false }: { verified?: boolean }) {
  return (
    <div className="contact-security-attribution">
      <Image src={cloudflareLogo} alt="" width={18} height={18} />
      <span>{verified ? "Verification by Cloudflare" : "Cloudflare Turnstile"}</span>
      <a href="https://www.cloudflare.com/turnstile-privacy-policy/" target="_blank" rel="noreferrer">Privacy</a>
      <a href="https://www.cloudflare.com/website-terms/" target="_blank" rel="noreferrer">Terms</a>
    </div>
  );
}

export function ContactSecurity({ state, retry, children }: {
  state: VerificationState;
  retry: () => void;
  children: ReactNode;
}) {
  const { text, Icon, spins } = securityLabels[state.status];

  return (
    <div className="contact-security" data-verification={state.status}>
      <div className="contact-security-row">
        <p className="contact-security-status" role="status" aria-live="polite" aria-atomic="true">
          <Icon size={18} className={spins ? "contact-spinner" : undefined} aria-hidden="true" />
          {text}{state.status === "failed" && <span className="sr-only">. {state.message}</span>}
        </p>
        {state.status === "failed" && <button className="text-link" type="button" onClick={retry}>Retry verification</button>}
      </div>
      {state.status === "failed" && <p className="contact-security-description" aria-hidden="true">{state.message}</p>}
      {children}
      <CloudflareAttribution />
    </div>
  );
}
