import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { mapAlumniClassYearRow, mapAlumniRow } from "@/lib/mappers";
import type { AlumniClassYear, AlumniProfile } from "@/lib/types";

const alumniRows = cached(
  async () => (await publicClient().from("alumni").select("*, alumni_class_years(label)").order("sort_order")).data ?? [],
  "alumni-v1",
  [TAGS.alumni],
);
const classYearRows = cached(async () => (await publicClient().from("alumni_class_years").select("*").order("sort_order")).data ?? [], "alumni-years-v1", [TAGS.alumni]);

export async function getAlumni(): Promise<AlumniProfile[]> {
  return (await alumniRows()).map(mapAlumniRow);
}

// Admin-ordered — controls both the filter pill order and the section order
// on the public Alumni page.
export async function getAlumniClassYears(): Promise<AlumniClassYear[]> {
  return (await classYearRows()).map(mapAlumniClassYearRow);
}
