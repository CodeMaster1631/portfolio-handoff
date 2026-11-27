import { isIP } from "node:net";
import { z } from "zod";
import type { contactSchema } from "./contact-fields";

export function getContactConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM?.trim();
  const to = process.env.CONTACT_TO?.trim();

  if (!apiKey || !from || !to || !z.email().safeParse(to).success) return null;
  return { apiKey, from, to };
}

const requestCounts = new Map<string, { count: number; expires: number }>();
const windowDuration = 15 * 60 * 1000;
const maximumClients = 1_000;

export function allowContactRequest(requestHeaders: Headers) {
  const header = process.env.CONTACT_CLIENT_IP_HEADER?.trim();
  const reportedAddress = header ? requestHeaders.get(header) : null;
  const address = reportedAddress && isIP(reportedAddress) ? reportedAddress : null;
  const bucket = address ?? "shared";
  const limit = address ? 5 : 20;
  const now = Date.now();
  const previous = requestCounts.get(bucket);

  if (previous && previous.expires > now) {
    if (previous.count >= limit) return false;
    previous.count += 1;
    return true;
  }

  if (requestCounts.size >= maximumClients) {
    for (const [key, value] of requestCounts) {
      if (value.expires <= now) requestCounts.delete(key);
    }
    if (requestCounts.size >= maximumClients) return false;
  }

  requestCounts.set(bucket, { count: 1, expires: now + windowDuration });
  return true;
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
