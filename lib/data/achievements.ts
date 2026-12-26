import { cache } from "react";
import { publicClient } from "@/lib/supabase/public";
import { TAGS, cached } from "@/lib/data/cache";
import { read } from "@/lib/data/read";
import { mapAchievementRow } from "@/lib/mappers";
import type { Achievement } from "@/lib/types";

const achievementRows = cached(
  () =>
    read(() =>
      publicClient()
        .from("achievements")
        .select("*, teams(name)")
        // Undated (historical) entries go after the dated ones; created_at keeps
        // entries that share a date in the order they were added.
        .order("date", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: true }),
    ),
  "achievements-v1",
  [TAGS.achievements, TAGS.teams],
);

export const getAchievements = cache(async (): Promise<Achievement[]> => (await achievementRows()).map(mapAchievementRow));

export const getAchievementById = cache(async (id: string): Promise<Achievement | null> => {
  return (await getAchievements()).find((a) => a.id === id) ?? null;
});
