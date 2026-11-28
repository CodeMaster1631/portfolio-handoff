"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Check, CircleAlert, LoaderCircle, RefreshCw, Send } from "lucide-react";
import { z } from "zod";
import { sendContactMessage } from "@/app/contact-action";
import { contactDeliveryError, contactFields, contactLimits, contactSchema, contactTopics, type ContactResult } from "@/lib/contact-fields";
import { Button } from "./button";
import { ContactTurnstile } from "./contact-turnstile";

const fields = [
  { name: "name", label: "Name", placeholder: "Your name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email address", placeholder: "you@example.com", type: "email", autoComplete: "email" },
  { name: "message", label: "Message", placeholder: "Tell me what’s on your mind…" },
] as const;

export function ContactForm({ turnstileSiteKey, email }: { turnstileSiteKey?: string; email: string }) {
  const [result, setResult] = useState<ContactResult | { status: "sending" }>({ status: "idle" });
  const [token, setToken] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [widgetVersion, setWidgetVersion] = useState(0);
  const submitting = useRef(false);
  const previousSubmission = useRef<{ payload: string; id: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const restarting = useRef(false);
  const enabled = Boolean(turnstileSiteKey);
  const sending = result.status === "sending";
  const sendFailure = result.status === "error" && !result.errors;
  const inlineError = sendFailure ? result.message : verificationError;
  const topicError = result.status === "error" ? result.errors?.subject?.[0] : undefined;

  const acceptToken = useCallback((nextToken: string) => {
    setToken(nextToken);
    setVerificationError(null);
  }, []);

  const rejectToken = useCallback((message: string) => {
    setToken(null);
    setVerificationError(message);
  }, []);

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
    if (!enabled || !token || submitting.current) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const input = contactSchema.safeParse(contactFields(data));

    if (!input.success) {
      const errors = z.flattenError(input.error).fieldErrors;
      setResult({ status: "error", message: "Check the highlighted fields.", errors });
      const firstInvalidField = errors.subject ? "subject" : fields.find(({ name }) => errors[name])?.name;
      if (firstInvalidField) form.querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)?.focus();
      return;
    }

    const payload = JSON.stringify(input.data);
    const id = previousSubmission.current?.payload === payload
      ? previousSubmission.current.id
      : crypto.randomUUID();
    previousSubmission.current = { payload, id };
    data.set("submissionId", id);
    data.set("cf-turnstile-response", token);

    submitting.current = true;
    setToken(null);
    setResult({ status: "sending" });
    try {
      const response = await sendContactMessage(data);
      setResult(response);
      if (response.status === "sent") previousSubmission.current = null;
    } catch {
      setResult({ status: "error", message: contactDeliveryError });
    } finally {
      setToken(null);
      setVerificationError(null);
      setWidgetVersion((version) => version + 1);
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
      </div>
    );
  }

  const SubmitIcon = sending ? LoaderCircle : sendFailure ? RefreshCw : Send;

  return (
    <form ref={formRef} className="contact-panel contact-form" method="post" onSubmit={submit} noValidate>
      <p className="sr-only" role="status">
        {sending ? "Sending your message." : enabled && !token && !inlineError ? "Waiting for security verification." : ""}
      </p>
      <fieldset disabled={!enabled || sending} aria-busy={sending}
        aria-describedby={enabled ? undefined : "contact-unavailable"}>
        <legend className="sr-only">Send a message</legend>
        <fieldset className="contact-topics" aria-describedby={topicError ? "contact-topic-error" : undefined}>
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
        {turnstileSiteKey && (
          <ContactTurnstile key={widgetVersion} siteKey={turnstileSiteKey} onToken={acceptToken} onError={rejectToken} />
        )}
        {inlineError && !sending && (
          <div className="contact-send-error" role="alert">
            <p><CircleAlert size={18} aria-hidden="true" /> {sendFailure ? "Couldn’t send message." : "Security verification needed."}</p>
            <p>{inlineError}</p>
          </div>
        )}
        <Button type="submit" disabled={!token}>
          {sending ? "Sending…" : sendFailure ? "Try again" : "Send message"}
          <SubmitIcon className={sending ? "contact-spinner" : undefined} size={16} aria-hidden="true" />
        </Button>
      </fieldset>
      {inlineError && !sending && <p className="contact-send-alternative">Alternatively, <a href={`mailto:${email}`}>email me directly <ArrowUpRight size={14} aria-hidden="true" /></a></p>}
      {!enabled && <p className="form-notice" id="contact-unavailable">The contact form is currently unavailable. Please reach me by email.</p>}
      {result.status === "error" && result.errors && <p role="alert" className="field-error">{result.message}</p>}
    </form>
  );
}
