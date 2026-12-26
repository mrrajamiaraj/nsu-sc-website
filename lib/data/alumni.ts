import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { read } from "@/lib/data/read";
import { ALUMNI_COLUMNS, readPublic } from "@/lib/data/public-columns";
import { mapAlumniClassYearRow, mapAlumniRow } from "@/lib/mappers";
import type { AlumniClassYear, AlumniProfile } from "@/lib/types";

const alumniRows = cached(
  // No phone numbers here, so they stay out of the page HTML; /api/alumni/<id>/phone gives them out.
  async () => readPublic((cols) => publicClient().from("alumni").select(`${cols}, alumni_class_years(label)`).order("sort_order"), ALUMNI_COLUMNS),
  "alumni-v1",
  [TAGS.alumni],
);
const classYearRows = cached(() => read(() => publicClient().from("alumni_class_years").select("*").order("sort_order")), "alumni-years-v1", [TAGS.alumni]);

export async function getAlumni(): Promise<AlumniProfile[]> {
  return (await alumniRows()).map(mapAlumniRow);
}

// Admin-ordered — controls both the filter pill order and the section order
// on the public Alumni page.
export async function getAlumniClassYears(): Promise<AlumniClassYear[]> {
  return (await classYearRows()).map(mapAlumniClassYearRow);
}
