"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { allowContactRequest, deliverContactMessage, getContactConfig } from "@/lib/contact-delivery";
import { contactFields, contactSchema, type ContactResult } from "@/lib/contact-fields";

const unavailable = "The contact form is currently unavailable.";
const deliveryError = "Your message could not be sent. Please try again later.";

export async function sendContactMessage(data: FormData): Promise<ContactResult> {
  const config = getContactConfig();
  if (!config) return { status: "error", message: unavailable };

  if (data.get("website") !== "") {
    return { status: "error", message: "Your message could not be submitted." };
  }

  const input = contactSchema.safeParse(contactFields(data));
  if (!input.success) {
    return { status: "error", message: "Check the highlighted fields.", errors: z.flattenError(input.error).fieldErrors };
  }

  const submissionId = z.uuid().safeParse(data.get("submissionId"));
  if (!submissionId.success) {
    return { status: "error", message: "Reload the page and try again." };
  }

  if (!allowContactRequest(await headers())) {
    return { status: "error", message: "Too many attempts. Please try again in a few minutes." };
  }

  try {
    if (await deliverContactMessage(config, input.data, submissionId.data)) {
      return { status: "sent", message: "Your message was accepted for delivery." };
    }
  } catch {
    console.error("Contact provider request failed");
  }

  return { status: "error", message: deliveryError };
}
