"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { contactTurnstileAction } from "@/lib/contact-fields";
import { getTheme } from "@/lib/theme";

export type TurnstileVerification = { token: string | null; error?: string };

type TurnstileOptions = {
  sitekey: string;
  action: string;
  appearance: "interaction-only";
  theme: "light" | "dark";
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

    function fail() {
      script.remove();
      reject(new Error("Turnstile script unavailable"));
    }

    script.onload = () => {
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

export function ContactTurnstile({ siteKey, pending, onVerification }: {
  siteKey: string;
  pending: boolean;
  onVerification: (verification: TurnstileVerification) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);
  const [widgetVisible, setWidgetVisible] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let active = true;
    let removeWidget: (() => void) | undefined;
    // The widget may stay on screen briefly after the interaction callback ends.
    const observer = new ResizeObserver(([entry]) => {
      if (active) setWidgetVisible(entry.contentRect.height > 0);
    });
    observer.observe(container);

    function update(token: string | null, error?: string) {
      if (active) onVerification({ token, error });
    }

    function updateInteraction(visible: boolean) {
      if (active) setInteractive(visible);
    }

    function clearToken() {
      updateInteraction(false);
      update(null);
    }

    void loadTurnstile().then((api) => {
      if (!active) return;
      const widgetId = api.render(container, {
        sitekey: siteKey,
        action: contactTurnstileAction,
        appearance: "interaction-only",
        theme: getTheme(),
        size: container.clientWidth >= 300 ? "normal" : "compact",
        "response-field": false,
        "refresh-expired": "auto",
        "refresh-timeout": "auto",
        callback: (token) => update(token),
        "before-interactive-callback": () => updateInteraction(true),
        "after-interactive-callback": () => updateInteraction(false),
        "expired-callback": clearToken,
        "timeout-callback": clearToken,
        "error-callback": () => update(null, "Cloudflare couldn’t complete verification."),
        "unsupported-callback": () => update(null, "This browser couldn’t run the security check."),
      });
      removeWidget = () => api.remove(widgetId);
    }).catch(() => update(null, "Cloudflare couldn’t load the security check."));

    return () => {
      active = false;
      observer.disconnect();
      removeWidget?.();
    };
  }, [siteKey, onVerification]);

  return (
    <>
      <div role="status" aria-atomic="true">
        {pending && !interactive && !widgetVisible && (
          <span className="contact-verification-badge">
            <LoaderCircle size={16} className="contact-spinner" aria-hidden="true" />
            Verification in progress
          </span>
        )}
      </div>
      <div ref={containerRef} className="min-w-0" />
    </>
  );
}
