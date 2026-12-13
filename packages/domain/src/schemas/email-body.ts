import { z } from "zod";

// The text sent to the AI for analysis. The limit is counted after trimming.
export const EMAIL_BODY_MAX = 2000;

const REQUIRED = "Paste the email contents to analyze.";

export const ParseEmailBody = z.object(
  {
    body: z
      .string({ required_error: REQUIRED, invalid_type_error: REQUIRED })
      .trim()
      .min(1, REQUIRED)
      .max(EMAIL_BODY_MAX, `The email is too long. The limit is ${EMAIL_BODY_MAX} characters.`),
  },
  { required_error: REQUIRED, invalid_type_error: REQUIRED }
);
