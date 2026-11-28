"use client";

import { useEffect, useRef } from "react";
import { contactTurnstileAction } from "@/lib/contact-fields";

export type VerificationStart = "checking" | "retrying" | "refreshing";
type PendingVerification = VerificationStart | "delayed" | "stalled";

export type VerificationState =
  | { status: PendingVerification; interactive?: boolean }
  | { status: "verified"; token: string }
  | { status: "failed"; message: string };

export const verificationTiming = { delayed: 5000, stalled: 20000, timeout: 45000 };

type TurnstileOptions = {
  sitekey: string;
  action: string;
  appearance: "interaction-only";
  theme: "light";
  size: "normal" | "compact";
  retry: "never";
  "response-field": false;
  "refresh-expired": "auto";
  "refresh-timeout": "auto";
  callback: (token: string) => void;
  "before-interactive-callback": () => void;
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

    const timeout = window.setTimeout(fail, verificationTiming.timeout);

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

export function ContactTurnstile({ siteKey, start, onStatus }: {
  siteKey: string;
  start: VerificationStart;
  onStatus: (state: VerificationState) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let active = true;
    let removeWidget: (() => void) | undefined;
    let pending: PendingVerification = start;
    let interactive = false;
    let status: VerificationState["status"] = start;
    let timers: number[] = [];

    function update(state: VerificationState) {
      if (!active) return;
      status = state.status;
      onStatus(state);
    }

    function clearTimers() {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
    }

    function showPending(phase: PendingVerification) {
      pending = phase;
      update({ status: phase, interactive });
    }

    function fail(message: string) {
      if (status === "failed" || status === "verified") return;
      clearTimers();
      update({ status: "failed", message });
    }

    function begin(phase: VerificationStart) {
      if (!active || status === "failed") return;
      clearTimers();
      interactive = false;
      showPending(phase);
      timers = [
        window.setTimeout(() => showPending("delayed"), verificationTiming.delayed),
        window.setTimeout(() => showPending("stalled"), verificationTiming.stalled),
        window.setTimeout(() => fail("The security check timed out."), verificationTiming.timeout),
      ];
    }

    begin(start);
    void loadTurnstile().then((api) => {
      if (!active || status === "failed") return;
      const widgetId = api.render(container, {
        sitekey: siteKey,
        action: contactTurnstileAction,
        appearance: "interaction-only",
        theme: "light",
        size: container.clientWidth >= 300 ? "normal" : "compact",
        retry: "never",
        "response-field": false,
        "refresh-expired": "auto",
        "refresh-timeout": "auto",
        callback: (token) => {
          if (!token || status === "failed") return;
          clearTimers();
          update({ status: "verified", token });
        },
        "before-interactive-callback": () => {
          if (status === "failed" || status === "verified") return;
          interactive = true;
          showPending(pending);
        },
        "expired-callback": () => begin("refreshing"),
        "timeout-callback": () => begin("refreshing"),
        "error-callback": () => fail("A network or browser setting may be blocking the check."),
        "unsupported-callback": () => fail("This browser couldn’t run the security check."),
      });
      removeWidget = () => api.remove(widgetId);
    }).catch(() => fail("Cloudflare couldn’t load the security check. Check your connection or browser settings."));

    return () => {
      active = false;
      clearTimers();
      removeWidget?.();
    };
  }, [siteKey, start, onStatus]);

  return <div ref={containerRef} className="min-w-0" />;
}
