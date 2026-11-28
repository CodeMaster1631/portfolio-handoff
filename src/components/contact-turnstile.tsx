"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { contactTurnstileAction } from "@/lib/contact-fields";

type TurnstileOptions = {
  sitekey: string;
  action: string;
  appearance: "interaction-only";
  theme: "light";
  size: "compact";
  "response-field": false;
  "refresh-expired": "auto";
  "refresh-timeout": "auto";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
  "error-callback": () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileOptions) => string;
      remove: (widgetId: string) => void;
    };
  }
}

export function ContactTurnstile({ siteKey, onToken, onError }: {
  siteKey: string;
  onToken: (token: string) => void;
  onError: (message: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready || !containerRef.current) return;
    const api = window.turnstile;
    if (!api) {
      onError("Security verification couldn’t load. Please email me directly.");
      return;
    }

    let active = true;
    let widgetId: string;
    try {
      widgetId = api.render(containerRef.current, {
        sitekey: siteKey,
        action: contactTurnstileAction,
        appearance: "interaction-only",
        theme: "light",
        size: "compact",
        "response-field": false,
        "refresh-expired": "auto",
        "refresh-timeout": "auto",
        callback: (token) => { if (active) onToken(token); },
        "expired-callback": () => { if (active) onError("Security verification expired. Renewing it now."); },
        "timeout-callback": () => { if (active) onError("Security verification timed out. Please try the new challenge."); },
        "error-callback": () => { if (active) onError("Security verification couldn’t finish. Please try the new challenge or email me directly."); },
      });
    } catch {
      onError("Security verification couldn’t load. Please email me directly.");
      return;
    }

    return () => {
      active = false;
      api.remove(widgetId);
    };
  }, [ready, siteKey, onToken, onError]);

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive" onReady={() => setReady(true)}
        onError={() => onError("Security verification couldn’t load. Please email me directly.")} />
      <div ref={containerRef} />
    </>
  );
}
