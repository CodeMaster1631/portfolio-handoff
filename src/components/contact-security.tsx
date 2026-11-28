import Image from "next/image";
import { ArrowUpRight, CircleAlert, Clock, LoaderCircle, ShieldCheck, ShieldX } from "lucide-react";
import cloudflareLogo from "devicon/icons/cloudflare/cloudflare-original.svg";
import type { ReactNode } from "react";
import { Button } from "./button";
import type { VerificationState } from "./contact-turnstile";

const securityCopy = {
  checking: {
    title: "Running security check…",
    subtitle: "Protected by Cloudflare Turnstile",
    helper: "This usually takes just a moment.",
    Icon: LoaderCircle,
  },
  delayed: {
    title: "Taking longer than usual",
    subtitle: "Cloudflare verification is still running.",
    helper: "You can continue writing while we verify.",
    Icon: Clock,
  },
  stalled: {
    title: "Having trouble verifying?",
    subtitle: "Your message hasn’t been sent.",
    helper: "Try the suggestions below, then restart verification. Your message details will stay here.",
    Icon: CircleAlert,
  },
  retrying: {
    title: "Restarting security check…",
    subtitle: "Cloudflare Turnstile is checking again.",
    helper: "Please keep this page open. Your entered details are preserved.",
    Icon: LoaderCircle,
  },
  refreshing: {
    title: "Refreshing security check…",
    subtitle: "Cloudflare Turnstile is checking again.",
    helper: "You can continue writing while we verify.",
    Icon: LoaderCircle,
  },
  verified: {
    title: "Security check completed",
    subtitle: "Protected by Cloudflare Turnstile",
    helper: "You’re all set. You can send your message now.",
    Icon: ShieldCheck,
  },
  failed: {
    title: "We couldn’t complete verification",
    subtitle: "Your message hasn’t been sent.",
    helper: "Your entered details are still here.",
    Icon: ShieldX,
  },
} satisfies Record<VerificationState["status"], { title: string; subtitle: string; helper: string; Icon: typeof LoaderCircle }>;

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

export function ContactSecurity({ state, retry, email, readyToSend, rateLimited, sending, children }: {
  state: VerificationState;
  retry: () => void;
  email: string;
  readyToSend: boolean;
  rateLimited: boolean;
  sending: boolean;
  children: ReactNode;
}) {
  const { status } = state;
  const { title, subtitle, helper, Icon } = securityCopy[status];
  const recovering = status === "stalled" || status === "failed";
  const spins = status === "checking" || status === "retrying" || status === "refreshing";
  const description = status === "verified" && !readyToSend
    ? rateLimited ? "You can send your message after the sending limit expires." : "Complete the form to send your message."
    : helper;

  return (
    <>
      <div className="contact-security" data-verification={status}>
        <div className="contact-security-row">
          <div className="contact-security-summary">
            <span className="contact-security-icon" aria-hidden="true">
              <Icon size={18} className={spins ? "contact-spinner" : undefined} />
            </span>
            <div>
              <p className="contact-security-title" id="contact-security-status" tabIndex={-1}>
                {title}
              </p>
              <p className="contact-security-description">{subtitle}</p>
            </div>
          </div>
          {/*<span className="contact-security-provider">*/}
          {/*  <Image src={cloudflareLogo} alt="" width={16} height={16} />*/}
          {/*  Cloudflare*/}
          {/*</span>*/}
        </div>
        <p className="sr-only" role="status" aria-atomic="true">
          {status !== "failed" && (("interactive" in state && state.interactive)
            ? `${title}. Complete the Cloudflare challenge below.`
            : title)}
        </p>
        <p className="sr-only" role="alert" aria-atomic="true">
          {status === "failed" && `${title}. ${subtitle} ${state.message}`}
        </p>
        <p className="contact-security-description">
          {status === "failed" && `${state.message} `}{description}
        </p>
        {"interactive" in state && state.interactive &&
          <p className="contact-security-description">Complete the Cloudflare challenge below.</p>}
        {children}
        {status === "delayed" && (
          <details className="contact-security-help">
            <summary>Why is this taking so long?</summary>
            <p>An unstable connection, a VPN or proxy, or a browser extension can interfere with verification.</p>
          </details>
        )}
        {status === "stalled" && (
          <ul className="contact-security-steps">
            <li>Temporarily disconnect your VPN or proxy if it’s safe to do so.</li>
            <li>Check whether a browser extension is blocking this challenge.</li>
            <li>Check your internet connection or try another network.</li>
          </ul>
        )}
        <div className="contact-security-attribution">
          <TurnstileLegalLinks />
        </div>
      </div>
      {status === "retrying" && <div className="contact-retry-progress" aria-hidden="true" />}
      {recovering && !sending && (
        <div className="contact-submit">
          <Button type="button" onClick={retry}>Retry verification</Button>
          {!rateLimited && (
            <a className="button secondary" href={`mailto:${email}`}>
              Email me directly <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </>
  );
}
