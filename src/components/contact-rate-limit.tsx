"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, TriangleAlert } from "lucide-react";

function secondsRemaining(retryAt: number) {
  return Math.max(0, Math.ceil((retryAt - performance.now()) / 1000));
}

export function ContactRateLimit({ retryAt, email, onElapsed }: {
  retryAt: number | null;
  email: string;
  onElapsed: () => void;
}) {
  const [seconds, setSeconds] = useState(() => retryAt === null ? null : secondsRemaining(retryAt));

  useEffect(() => {
    if (retryAt === null) return;
    const interval = window.setInterval(() => {
      const remaining = secondsRemaining(retryAt);
      if (remaining === 0) {
        window.clearInterval(interval);
        onElapsed();
      }
      setSeconds(remaining);
    }, 250);
    return () => window.clearInterval(interval);
  }, [retryAt, onElapsed]);

  return (
    <div className="contact-rate-limit" id="contact-rate-limit">
      <div role="status" aria-live="polite">
        <p><TriangleAlert size={18} aria-hidden="true" /> Temporary sending limit</p>
        <p>The form limits submissions to prevent spam. Your message is still here.</p>
      </div>
      {seconds === null ? <p>The server couldn’t provide a retry time.</p> : (
        <p>Try again in <strong role="timer" aria-live="off">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</strong>.</p>
      )}
      <a className="contact-direct-email" href={`mailto:${email}`}>Email me directly <ArrowUpRight size={14} aria-hidden="true" /></a>
    </div>
  );
}
