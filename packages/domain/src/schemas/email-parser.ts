import { z } from "zod";

export const ParseEmail = z.object({
  // 254 characters is the longest address that can receive mail.
  email: z.string().trim().max(254, "Must be a valid email address").email("Must be a valid email address"),
});

export type ParseEmailInput = z.infer<typeof ParseEmail>;