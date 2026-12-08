import { z } from "zod";
import { optionalEmailSchema, optionalPhoneSchema, optionalUrlSchema, requiredString } from "./shared";

// An empty field stays null ("automatic"); anything else must be a number in range.
const optionalNumber = (min: number, max: number, message: string) =>
  z.preprocess((v) => (v === null || v === undefined || String(v).trim() === "" ? null : Number(v)), z.number({ message }).min(min, message).max(max, message).nullable());

export const memberSchema = z
  .object({
    name: requiredString("Name"),
    designation: z.string().trim().optional().nullable(),
    tier: z.enum(["Executive", "Sub-Executive", "General", "Faculty Advisor"]),
    email: optionalEmailSchema,
    phone: optionalPhoneSchema,
    facebook: optionalUrlSchema,
    linkedin: optionalUrlSchema,
    additionalInfo: z.string().optional().nullable(),
    department: z.string().trim().max(80).optional().nullable(),
    batch: z.string().trim().max(40).optional().nullable(),
    sport: z.string().trim().max(40).optional().nullable(),
    instagram: optionalUrlSchema,
    whatsapp: optionalPhoneSchema,
    showContactPublicly: z.boolean(),
    photoFocusX: optionalNumber(0, 100, "Photo focus is 0–100."),
    photoFocusY: optionalNumber(0, 100, "Photo focus is 0–100."),
    photoZoom: optionalNumber(0.5, 3, "Photo zoom is 0.5–3."),
    /** The contact fields weren't shown (no Contact details access): don't require them. */
    contactsHidden: z.boolean().optional(),
  })
  // Sub-Executive members don't always have a distinct designation.
  .refine((data) => data.tier === "Sub-Executive" || Boolean(data.designation), {
    message: "Designation is required.",
    path: ["designation"],
  })
  .refine((data) => data.contactsHidden || Boolean(data.email || data.phone || data.facebook || data.linkedin), {
    message: "Provide at least one contact option: email, phone, Facebook, or LinkedIn.",
    path: ["email"],
  });
