"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Check, CircleAlert, LoaderCircle, RefreshCw, Send } from "lucide-react";
import { z } from "zod";
import { contactDeliveryError, contactFields, contactLimits, contactResponseSchema, contactSchema, contactTopics } from "@/lib/contact-fields";
import { Button } from "./button";
import { ContactRateLimit } from "./contact-rate-limit";
import { CloudflareAttribution, ContactSecurity } from "./contact-security";
import { ContactTurnstile, type VerificationState } from "./contact-turnstile";

const fields = [
  { name: "name", label: "Name", placeholder: "Your name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email address", placeholder: "you@example.com", type: "email", autoComplete: "email" },
  { name: "message", label: "Message", placeholder: "Tell me what’s on your mind…" },
] as const;

type ServerError = Extract<z.infer<typeof contactResponseSchema>, { status: "error" }>;
type ContactResult =
  | { status: "idle" | "sending" | "sent" }
  | ServerError
  | { status: "error"; reason: "network"; message: string; errors?: never }
  | { status: "rate-limited"; retryAt: number | null };

async function readResult(response: Response): Promise<ContactResult> {
  const body = await response.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    parsed = null;
  }
  const result = contactResponseSchema.safeParse(parsed);

  if (response.status === 429) {
    const retryAfter = response.headers.get("Retry-After");
    let duration = null;
    if (result.success && result.data.status === "rate-limited") duration = result.data.retryAfterMs;
    else if (retryAfter && /^\d+$/.test(retryAfter)) duration = Number(retryAfter) * 1000;
    else if (retryAfter) duration = Date.parse(retryAfter) - Date.now();

    return { status: "rate-limited", retryAt: duration !== null && Number.isFinite(duration)
      ? performance.now() + Math.max(0, duration) : null };
  }

  if (result.success && response.ok && result.data.status === "sent") return result.data;
  if (result.success && !response.ok && result.data.status === "error") return result.data;
  return { status: "error", reason: "server", message: contactDeliveryError };
}

export function ContactForm({ turnstileSiteKey, email }: { turnstileSiteKey?: string; email: string }) {
  const [result, setResult] = useState<ContactResult>({ status: "idle" });
  const [verification, setVerification] = useState<VerificationState>({ status: "verifying" });
  const [limitElapsed, setLimitElapsed] = useState(false);
  const [widgetVersion, setWidgetVersion] = useState(0);
  const submitting = useRef(false);
  const previousSubmission = useRef<{ payload: string; id: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const restarting = useRef(false);
  const enabled = Boolean(turnstileSiteKey);
  const sending = result.status === "sending";
  const rateLimited = result.status === "rate-limited";
  const token = verification.status === "verified" ? verification.token : null;
  const sendFailure = result.status === "error" && !result.errors;
  const topicError = result.status === "error" ? result.errors?.subject?.[0] : undefined;

  const limitFinished = useCallback(() => {
    setResult({ status: "idle" });
    setLimitElapsed(true);
  }, []);

  function refreshVerification() {
    setVerification({ status: "refreshing" });
    setWidgetVersion((version) => version + 1);
  }

  useEffect(() => {
    if (result.status === "sent") {
      successHeading.current?.focus({ preventScroll: true });
      successHeading.current?.closest(".contact-success")?.scrollIntoView({ block: "nearest" });
    }
    if (result.status === "idle" && restarting.current) {
      restarting.current = false;
      formRef.current?.querySelector<HTMLInputElement>("#contact-name")?.focus();
    }
  }, [result.status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || !token || rateLimited || submitting.current) return;
    setLimitElapsed(false);

    const form = event.currentTarget;
    const data = new FormData(form);
    const input = contactSchema.safeParse(contactFields(data));

    if (!input.success) {
      const errors = z.flattenError(input.error).fieldErrors;
      setResult({ status: "error", reason: "validation", message: "Check the highlighted fields.", errors });
      const firstInvalidField = errors.subject ? "subject" : fields.find(({ name }) => errors[name])?.name;
      if (firstInvalidField) form.querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)?.focus();
      return;
    }

    const payload = JSON.stringify(input.data);
    const id = previousSubmission.current?.payload === payload
      ? previousSubmission.current.id
      : crypto.randomUUID();
    previousSubmission.current = { payload, id };
    submitting.current = true;
    setResult({ status: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input.data, website: data.get("website"), submissionId: id, token }),
        signal: AbortSignal.timeout(25000),
      });
      const nextResult = await readResult(response);
      setResult(nextResult);
      if (nextResult.status === "sent") {
        previousSubmission.current = null;
        setVerification({ status: "verifying" });
      } else {
        refreshVerification();
      }
    } catch {
      setResult({ status: "error", reason: "network", message: "The connection was interrupted. Your message is still here." });
      refreshVerification();
    } finally {
      submitting.current = false;
    }
  }

  if (result.status === "sent") {
    return (
      <div className="contact-panel contact-success">
        <div className="contact-success-mark" aria-hidden="true">
          <span /><span /><span />
          <Check size={42} strokeWidth={2.5} />
        </div>
        <h3 ref={successHeading} tabIndex={-1}>Message sent<span>.</span></h3>
        <p>Thank you for getting in touch. I look forward to reading your message.</p>
        <Button type="button" variant="secondary" onClick={() => {
          restarting.current = true;
          setResult({ status: "idle" });
        }}>
          <ArrowLeft size={16} aria-hidden="true" /> Send another message
        </Button>
        <CloudflareAttribution verified />
      </div>
    );
  }

  const SubmitIcon = sending ? LoaderCircle : sendFailure ? RefreshCw : Send;
  let errorTitle = "Couldn’t send message.";
  if (sendFailure && result.reason === "captcha") errorTitle = "Security verification needed.";
  if (sendFailure && result.reason === "network") errorTitle = "Connection interrupted.";

  return (
    <form ref={formRef} className="contact-panel contact-form" method="post" onSubmit={submit} noValidate>
      <p className="sr-only" role="status">
        {sending ? "Sending your message." : limitElapsed ? "The sending limit has expired. You can try again." : ""}
      </p>
      <fieldset disabled={!enabled} aria-busy={sending}
        aria-describedby={enabled ? undefined : "contact-unavailable"}>
        <legend className="sr-only">Send a message</legend>
        <fieldset className="contact-topics" disabled={sending} aria-describedby={topicError ? "contact-topic-error" : undefined}>
          <legend>What brings you here?</legend>
          <div className="contact-topic-options">
            {contactTopics.map((topic, index) => (
              <label className="contact-topic" key={topic}>
                <input className="sr-only" type="radio" name="subject" value={topic}
                  defaultChecked={index === 0} required />
                <span className="badge">{topic}</span>
              </label>
            ))}
          </div>
          {topicError && <p className="field-error" id="contact-topic-error">{topicError}</p>}
        </fieldset>
        {fields.map((field) => {
          const id = `contact-${field.name}`;
          const error = result.status === "error" ? result.errors?.[field.name]?.[0] : undefined;
          const inputProps = {
            id,
            name: field.name,
            placeholder: field.placeholder,
            maxLength: contactLimits[field.name],
            required: true,
            readOnly: sending,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? `${id}-error` : undefined,
          };
          return (
            <div className="form-field" key={field.name}>
              <label htmlFor={id}>{field.label}</label>
              {field.name === "message" ? (
                <textarea {...inputProps} rows={5} />
              ) : (
                <input {...inputProps} type={field.type} autoComplete={field.autoComplete} />
              )}
              {error && <span className="field-error" id={`${id}-error`}>{error}</span>}
            </div>
          );
        })}
        <div hidden>
          <label htmlFor="contact-website">Leave this field blank</label>
          <input id="contact-website" name="website" autoComplete="off" tabIndex={-1} />
        </div>
      </fieldset>
      {sendFailure && (
        <div className="contact-send-error" role="alert">
          <p><CircleAlert size={18} aria-hidden="true" /> {errorTitle}</p>
          <p>{result.message}</p>
        </div>
      )}
      {rateLimited && <ContactRateLimit retryAt={result.retryAt} email={email} onElapsed={limitFinished} />}
      {turnstileSiteKey && (
        <ContactSecurity state={verification} retry={refreshVerification}>
          <ContactTurnstile key={widgetVersion} siteKey={turnstileSiteKey} onStatus={setVerification} />
        </ContactSecurity>
      )}
      <div className="contact-submit" data-sending={sending}>
        <Button type="submit" disabled={!token || sending || rateLimited}
          aria-describedby={rateLimited ? "contact-rate-limit" : undefined}>
          {sending ? "Sending…" : sendFailure ? "Try again" : "Send message"}
          <SubmitIcon className={sending ? "contact-spinner" : undefined} size={16} aria-hidden="true" />
        </Button>
      </div>
      {(sendFailure || verification.status === "failed") && !sending && !rateLimited &&
        <p className="contact-send-alternative">Alternatively, <a href={`mailto:${email}`}>email me directly <ArrowUpRight size={14} aria-hidden="true" /></a></p>}
      {!enabled && <p className="form-notice" id="contact-unavailable">The contact form is currently unavailable. Please reach me by email.</p>}
      {result.status === "error" && result.errors && <p role="alert" className="field-error">{result.message}</p>}
    </form>
  );
}
