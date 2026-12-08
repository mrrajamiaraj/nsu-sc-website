import { z } from "zod";
import { emailSchema, optionalPhoneSchema, optionalUrlSchema, requiredString } from "./shared";

export const playerSchema = z.object({
  name: requiredString("Name"),
  email: emailSchema,
  phone: optionalPhoneSchema,
  showContactPublicly: z.boolean(),
  facebook: optionalUrlSchema,
  position: requiredString("Position"),
  bio: requiredString("Bio"),
  gender: z.enum(["Male", "Female"]).nullable(),
});

/** When the contact fields weren't shown (no Contact details access), email isn't asked for. */
export const playerSchemaNoContacts = playerSchema.extend({ email: z.string().optional().default("") });
