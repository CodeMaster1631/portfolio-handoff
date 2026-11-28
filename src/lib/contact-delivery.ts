import { z } from "zod";
import type { contactSchema } from "./contact-fields";

export function getContactConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM?.trim();
  const to = process.env.CONTACT_TO?.trim();

  if (!apiKey || !from || !to || !z.email().safeParse(to).success) return null;
  return { apiKey, from, to };
}

export async function deliverContactMessage(
  config: NonNullable<ReturnType<typeof getContactConfig>>,
  fields: z.infer<typeof contactSchema>,
  submissionId: string,
) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `portfolio-contact/${submissionId}`,
    },
    body: JSON.stringify({
      from: config.from,
      to: [config.to],
      reply_to: fields.email,
      subject: `[Portfolio] ${fields.subject}`,
      text: `From ${fields.name} <${fields.email}>\n\n${fields.message}`,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    console.error("Contact provider rejected the message", response.status);
    return false;
  }

  const result: unknown = await response.json();
  return z.object({ id: z.string().min(1) }).safeParse(result).success;
}
