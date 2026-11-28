import { z } from "zod";

export const contactLimits = { name: 100, email: 254, message: 4000 };
export const contactDeliveryError = "Your message is still here. Please try again.";
export const contactTurnstileAction = "contact";
export const contactTopics = ["Job opportunity", "Collaboration", "Project enquiry", "Just saying hi"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(contactLimits.name, "Enter a shorter name."),
  email: z.string().trim().max(contactLimits.email, "Enter a shorter email address.")
    .pipe(z.email("Enter a valid email address.")),
  subject: z.enum(contactTopics, "Choose a topic."),
  message: z.string().trim().min(1, "Enter a message.").max(contactLimits.message, "Enter a message under 4,000 characters."),
});

const contactFieldErrors = z.partialRecord(contactSchema.keyof(), z.array(z.string()));

export const contactResponseSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("sent") }),
  z.object({ status: z.literal("rate-limited"), retryAfterMs: z.number().int().positive() }),
  z.object({
    status: z.literal("error"),
    reason: z.enum(["validation", "captcha", "server"]),
    message: z.string(),
    errors: contactFieldErrors.optional(),
  }),
]);

export function contactFields(data: FormData) {
  return {
    name: data.get("name") ?? "",
    email: data.get("email") ?? "",
    subject: data.get("subject") ?? "",
    message: data.get("message") ?? "",
  };
}
