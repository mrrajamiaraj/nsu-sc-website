import { cache } from "react";
import { getAdminSession } from "@/lib/admin/session";
import { isEmptyHtml } from "@/lib/admin/attention";

// What the Control Room and its Fitness check read, fetched once per request and shared
// (React cache): one summary call and one events query instead of a query per number.

export interface DashboardSummary {
  members: number;
  members_with_photo: number;
  players: number;
  squads: number;
  squads_with_players: number;
  achievements: number;
  achievements_with_photo: number;
  posts: number;
  posts_with_cover: number;
  alumni: number;
  alumni_with_photo: number;
  partners: number;
  partners_with_logo: number;
  empty_posts: { id: string; title: string }[];
  empty_squads: { id: string; name: string }[];
}

/** supabase/migrations/0037; until it has run, the same numbers from separate queries. */
export const getDashboardSummary = cache(async (): Promise<DashboardSummary> => {
  const { supabase } = await getAdminSession();
  const { data, error } = await supabase.rpc("admin_dashboard_summary");
  if (!error && data) return data as DashboardSummary;

  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const head = { count: "exact" as const, head: true };
  const { data: panel } = await supabase.from("panels").select("id").eq("is_active", true).maybeSingle();
  const [members, membersWithPhoto, players, teams, squadPlayers, achievements, achievementsWithPhoto, posts, alumni, alumniWithPhoto, partners, partnersWithLogo] = await Promise.all([
    panel ? count(supabase.from("members").select("id", head).eq("panel_id", panel.id)) : 0,
    panel ? count(supabase.from("members").select("id", head).eq("panel_id", panel.id).not("photo", "is", null)) : 0,
    count(supabase.from("players").select("id", head)),
    supabase.from("teams").select("id, name").order("name"),
    supabase.from("players").select("team_id"),
    count(supabase.from("achievements").select("id", head)),
    count(supabase.from("achievements").select("id", head).not("photo", "is", null)),
    supabase.from("blog_posts").select("id, title, content, cover_image").order("date", { ascending: false }),
    count(supabase.from("alumni").select("id", head)),
    count(supabase.from("alumni").select("id", head).not("photo", "is", null)),
    count(supabase.from("sponsors").select("id", head)),
    count(supabase.from("sponsors").select("id", head).not("logo", "is", null)),
  ]);
  const withPlayers = new Set((squadPlayers.data ?? []).map((r) => r.team_id as string));
  const postRows = (posts.data ?? []) as { id: string; title: string; content: string | null; cover_image: string | null }[];
  const teamRows = (teams.data ?? []) as { id: string; name: string }[];
  return {
    members,
    members_with_photo: membersWithPhoto,
    players,
    squads: teamRows.length,
    squads_with_players: withPlayers.size,
    achievements,
    achievements_with_photo: achievementsWithPhoto,
    posts: postRows.length,
    posts_with_cover: postRows.filter((p) => p.cover_image).length,
    alumni,
    alumni_with_photo: alumniWithPhoto,
    partners,
    partners_with_logo: partnersWithLogo,
    empty_posts: postRows.filter((p) => isEmptyHtml(p.content)).map(({ id, title }) => ({ id, title })),
    empty_squads: teamRows.filter((t) => !withPlayers.has(t.id)),
  };
});

/** Every event row, newest first: the Control Room's next-up and the Fitness checks share it. */
export const getDashboardEvents = cache(async () => {
  const { supabase } = await getAdminSession();
  return supabase.from("events").select("*").order("date", { ascending: false });
});
