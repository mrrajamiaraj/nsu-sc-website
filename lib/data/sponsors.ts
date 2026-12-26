import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { read } from "@/lib/data/read";
import { mapSponsorRow } from "@/lib/mappers";
import type { Sponsor } from "@/lib/types";

const sponsorRows = cached(() => read(() => publicClient().from("sponsors").select("*").order("sort_order").order("name")), "sponsors-v1", [TAGS.partners]);

// Admin-defined order within each category; callers group by `category`.
export const getSponsors = cache(async (): Promise<Sponsor[]> => (await sponsorRows()).map(mapSponsorRow));
