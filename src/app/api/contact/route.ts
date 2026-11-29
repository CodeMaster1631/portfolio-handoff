import { z } from "zod";
import { deliverContactMessage, getContactConfig } from "@/lib/contact-delivery";
import { contactDeliveryError, contactSchema } from "@/lib/contact-fields";
import { contactClientIp, contactRetryAfterMs, getContactProtectionConfig, verifyContactToken } from "@/lib/contact-protection";

const unavailable = "The contact form is currently unavailable.";
const verificationFailed = "Security verification failed. Please complete the new check and try again.";
const verificationUnavailable = "Security verification is temporarily unavailable. Please try again or email me directly.";
const submissionSchema = contactSchema.extend({
  website: z.literal(""),
  submissionId: z.uuid(),
  token: z.string().min(1).max(2048),
});
const maxBodyBytes = 48 * 1024;

function contactError(status: number, reason: "validation" | "captcha" | "server", message: string) {
  return Response.json({ status: "error", reason, message }, { status });
}

async function readContactBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;

  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode()) as unknown;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const config = getContactConfig();
  const protection = getContactProtectionConfig();
  if (!config || !protection) return contactError(503, "server", unavailable);

  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return contactError(415, "validation", "Your message could not be submitted.");
  }

  const submission = submissionSchema.safeParse(await readContactBody(request));
  if (!submission.success) {
    const { fieldErrors } = z.flattenError(submission.error);
    if (fieldErrors.website || fieldErrors.submissionId) {
      return contactError(400, "validation", "Your message could not be submitted.");
    }
    if (fieldErrors.token) return contactError(400, "captcha", verificationFailed);
    const errors = { name: fieldErrors.name, email: fieldErrors.email, subject: fieldErrors.subject, message: fieldErrors.message };
    if (!Object.values(errors).some(Boolean)) {
      return contactError(400, "validation", "Your message could not be submitted.");
    }
    return Response.json({ status: "error", reason: "validation", message: "Check the highlighted fields.", errors }, { status: 400 });
  }

  const address = contactClientIp(request.headers);
  if (!address) return contactError(503, "server", unavailable);

  try {
    const verification = await verifyContactToken(protection, submission.data.token);
    if (verification === "unavailable") return contactError(503, "server", verificationUnavailable);
    if (verification !== "verified") {
      return contactError(400, "captcha", verification === "expired"
        ? "Security verification expired. Please complete the new check and try again."
        : verificationFailed);
    }
  } catch {
    console.error("Contact security verification unavailable");
    return contactError(503, "server", verificationUnavailable);
  }

  try {
    const retryAfterMs = await contactRetryAfterMs(protection, address);
    if (retryAfterMs > 0) {
      return Response.json({ status: "rate-limited", retryAfterMs }, {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) },
      });
    }
  } catch {
    console.error("Contact rate limiter unavailable");
    return contactError(503, "server", unavailable);
  }

  try {
    if (await deliverContactMessage(config, submission.data, submission.data.submissionId)) {
      return Response.json({ status: "sent" });
    }
  } catch {
    console.error("Contact provider request failed");
  }

  return contactError(502, "server", contactDeliveryError);
}
