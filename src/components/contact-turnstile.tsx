"use client";

import { useEffect, useRef } from "react";
import { contactTurnstileAction } from "@/lib/contact-fields";

export type VerificationState =
  | { status: "verifying" | "refreshing" | "interaction" }
  | { status: "verified"; token: string }
  | { status: "failed"; message: string };

type TurnstileOptions = {
  sitekey: string;
  action: string;
  appearance: "interaction-only";
  theme: "light";
  size: "normal" | "compact";
  "response-field": false;
  "refresh-expired": "auto";
  "refresh-timeout": "auto";
  callback: (token: string) => void;
  "before-interactive-callback": () => void;
  "after-interactive-callback": () => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
  "error-callback": () => void;
  "unsupported-callback": () => void;
};

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptRequest: Promise<TurnstileApi> | undefined;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);

  scriptRequest ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;

    const timeout = window.setTimeout(fail, 12000);

    function fail() {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("Turnstile script unavailable"));
    }

    script.onload = () => {
      window.clearTimeout(timeout);
      if (window.turnstile) resolve(window.turnstile);
      else fail();
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch((error: unknown) => {
    scriptRequest = undefined;
    throw error;
  });

  return scriptRequest;
}

export function ContactTurnstile({ siteKey, onStatus }: {
  siteKey: string;
  onStatus: (state: VerificationState) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let active = true;
    let removeWidget: (() => void) | undefined;
    let currentStatus: VerificationState["status"] = "verifying";

    function update(state: VerificationState) {
      if (!active) return;
      currentStatus = state.status;
      onStatus(state);
    }

    void loadTurnstile().then((api) => {
      if (!active) return;
      const widgetId = api.render(container, {
        sitekey: siteKey,
        action: contactTurnstileAction,
        appearance: "interaction-only",
        theme: "light",
        size: container.clientWidth >= 300 ? "normal" : "compact",
        "response-field": false,
        "refresh-expired": "auto",
        "refresh-timeout": "auto",
        callback: (token) => update({ status: "verified", token }),
        "before-interactive-callback": () => update({ status: "interaction" }),
        "after-interactive-callback": () => {
          if (currentStatus === "interaction") update({ status: "verifying" });
        },
        "expired-callback": () => update({ status: "refreshing" }),
        "timeout-callback": () => update({ status: "refreshing" }),
        "error-callback": () => update({ status: "failed", message: "Cloudflare couldn’t complete the check." }),
        "unsupported-callback": () => update({ status: "failed", message: "This browser couldn’t run the security check." }),
      });
      removeWidget = () => api.remove(widgetId);
    }).catch(() => update({ status: "failed", message: "Cloudflare couldn’t load the security check." }));

    return () => {
      active = false;
      removeWidget?.();
    };
  }, [siteKey, onStatus]);

  return <div ref={containerRef} className="min-w-0" />;
}
