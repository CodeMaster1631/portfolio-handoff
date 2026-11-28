"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { deliverContactMessage, getContactConfig } from "@/lib/contact-delivery";
import { contactDeliveryError, contactFields, contactSchema, type ContactResult } from "@/lib/contact-fields";
import { allowContactSubmission, contactClientIp, getContactProtectionConfig, verifyContactToken } from "@/lib/contact-protection";

const unavailable = "The contact form is currently unavailable.";
const verificationFailed = "Security verification failed. Please complete the verification and try again.";
const submissionSchema = z.object({ website: z.literal(""), submissionId: z.uuid() });
const turnstileToken = z.string().min(1).max(2048);

export async function sendContactMessage(data: FormData): Promise<ContactResult> {
  const config = getContactConfig();
  const protection = getContactProtectionConfig();
  if (!config || !protection) return { status: "error", message: unavailable };

  const submission = submissionSchema.safeParse({
    website: data.get("website"),
    submissionId: data.get("submissionId"),
  });
  if (!submission.success) {
    return { status: "error", message: "Your message could not be submitted." };
  }

  const input = contactSchema.safeParse(contactFields(data));
  if (!input.success) {
    return { status: "error", message: "Check the highlighted fields.", errors: z.flattenError(input.error).fieldErrors };
  }

  const token = turnstileToken.safeParse(data.get("cf-turnstile-response"));
  if (!token.success) return { status: "error", message: verificationFailed };

  const address = contactClientIp(await headers());
  if (!address) return { status: "error", message: unavailable };

  try {
    const verification = await verifyContactToken(protection, token.data, address);
    if (verification !== "verified") {
      return {
        status: "error",
        message: verification === "expired"
          ? "Security verification expired. Please complete it again and retry."
          : verificationFailed,
      };
    }
  } catch {
    console.error("Contact security verification unavailable");
    return { status: "error", message: "Security verification is temporarily unavailable. Please try again." };
  }

  try {
    if (!await allowContactSubmission(protection, address)) {
      return { status: "error", message: "Too many submissions. Please try again in a few minutes." };
    }
  } catch {
    console.error("Contact rate limiter unavailable");
    return { status: "error", message: unavailable };
  }

  try {
    if (await deliverContactMessage(config, input.data, submission.data.submissionId)) {
      return { status: "sent", message: "Your message was accepted for delivery." };
    }
  } catch {
    console.error("Contact provider request failed");
  }

  return { status: "error", message: contactDeliveryError };
}
