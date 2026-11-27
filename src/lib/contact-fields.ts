import { z } from "zod";

export const contactLimits = { name: 100, email: 254, subject: 150, message: 4000 };

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(contactLimits.name, "Enter a shorter name."),
  email: z.email("Enter a valid email address.").max(contactLimits.email, "Enter a shorter email address."),
  subject: z.string().trim().min(1, "Enter a subject.").max(contactLimits.subject, "Enter a shorter subject.")
    .regex(/^[^\r\n]+$/, "Use a single line for the subject."),
  message: z.string().trim().min(1, "Enter a message.").max(contactLimits.message, "Enter a message under 4,000 characters."),
});

export type ContactField = keyof z.infer<typeof contactSchema>;

export type ContactResult =
  | { status: "idle" }
  | { status: "sent"; message: string }
  | { status: "error"; message: string; errors?: Partial<Record<ContactField, string[]>> };

export function contactFields(data: FormData) {
  return {
    name: data.get("name") ?? "",
    email: String(data.get("email") ?? "").trim(),
    subject: data.get("subject") ?? "",
    message: data.get("message") ?? "",
  };
}
