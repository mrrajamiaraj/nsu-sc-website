import { z } from "zod";
import { requiredString } from "./shared";

export const panelSchema = z.object({
  name: requiredString("Name"),
  /** When the term ends (YYYY-MM-DD); the default end of admin access. Optional. */
  termEndsOn: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date for the term end.")
    .nullable()
    .optional(),
});
