"use client";

import { useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { z } from "zod";
import { sendContactMessage } from "@/app/contact-action";
import { contactFields, contactLimits, contactSchema, type ContactResult } from "@/lib/contact-fields";
import { Button } from "./button";

const fields = [
  { name: "name", label: "Name", placeholder: "Your name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email address", placeholder: "you@example.com", type: "email", autoComplete: "email" },
  { name: "message", label: "Message", placeholder: "Tell me what’s on your mind…" },
] as const;

const contactTopics = ["Job opportunity", "Collaboration", "Project enquiry", "Just saying hi"] as const;

export function ContactForm({ enabled }: { enabled: boolean }) {
  const [result, setResult] = useState<ContactResult>({ status: "idle" });
  const [sending, setSending] = useState(false);
  const previousSubmission = useRef<{ payload: string; id: string } | null>(null);
  const topicError = result.status === "error" ? result.errors?.subject?.[0] : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || sending) return;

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

    setSending(true);
    setResult({ status: "idle" });
    try {
      const response = await sendContactMessage(data);
      setResult(response);
      if (response.status === "sent") {
        previousSubmission.current = null;
        form.reset();
      }
    } catch {
      setResult({ status: "error", message: "Your message could not be sent. Please try again later." });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="contact-form" method="post" onSubmit={submit} noValidate aria-busy={sending}>
      <fieldset disabled={!enabled || sending} aria-describedby={enabled ? undefined : "contact-unavailable"}>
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
          <input id="contact-website" name="website" autoComplete="off" />
        </div>
        <Button type="submit">{sending ? "Sending…" : "Send message"}<Send size={16} aria-hidden="true" /></Button>
      </fieldset>
      {!enabled && <p className="form-notice" id="contact-unavailable">The contact form is currently unavailable. Please reach me by email.</p>}
      {result.status === "error" && <p role="alert" className="field-error">{result.message}</p>}
      <p role="status" className="form-response">{result.status === "sent" ? result.message : ""}</p>
    </form>
  );
}
