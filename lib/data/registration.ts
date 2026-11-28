import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { mapRegistrationRow } from "@/lib/mappers";
import type { RegistrationSettings } from "@/lib/types";

const registrationRow = cached(async () => (await publicClient().from("registration_settings").select("*").eq("id", 1).single()).data, "registration-v1", [TAGS.registration]);

export const getRegistrationSettings = cache(async (): Promise<RegistrationSettings> => mapRegistrationRow(await registrationRow()));
