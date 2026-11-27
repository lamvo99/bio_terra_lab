import { z } from "zod";

export const searchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Enter at least two characters.")
    .max(80, "Search terms must be 80 characters or fewer."),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;

export const revalidatePayloadSchema = z
  .object({
    _type: z.string().min(1).max(64),
    slug: z
      .object({ current: z.string().min(1).max(120) })
      .partial()
      .optional(),
  })
  .passthrough();

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  consent: z.literal("on", {
    errorMap: () => ({ message: "Consent is required before subscribing." }),
  }),
});

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input.";
}
