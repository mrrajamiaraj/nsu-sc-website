import { createClient } from "@/lib/supabase/server";
import { mapEventRow } from "@/lib/mappers";
import { todayInDhaka, registrationState } from "@/lib/events";
import { NeedsAttention } from "@/components/admin/NeedsAttention";
import { ControlRoomView, type ControlRoomData } from "@/components/admin/control/ControlRoomView";
import { commentary, type AuditRow } from "@/lib/admin/commentary";
import { daysUntil, filled, nextEvent, pct } from "@/lib/admin/control-room";

export const dynamic = "force-dynamic";

const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;

async function loadControlRoom(): Promise<ControlRoomData> {
  const supabase = await createClient();
  const today = todayInDhaka();
  const year = today.slice(0, 4);

  const { data: panel } = await supabase.from("panels").select("id").eq("is_active", true).maybeSingle();
  const [members, membersWithPhoto, players, squads, squadPlayers, events, achievements, achievementsWithPhoto, posts, postsWithCover, alumni, alumniWithPhoto, partners, partnersWithLogo, site, audit] =
    await Promise.all([
      panel ? count(supabase.from("members").select("id", { count: "exact", head: true }).eq("panel_id", panel.id)) : 0,
      panel ? count(supabase.from("members").select("id", { count: "exact", head: true }).eq("panel_id", panel.id).not("photo", "is", null)) : 0,
      count(supabase.from("players").select("id", { count: "exact", head: true })),
      count(supabase.from("teams").select("id", { count: "exact", head: true })),
      supabase.from("players").select("team_id"),
      supabase.from("events").select("*"),
      count(supabase.from("achievements").select("id", { count: "exact", head: true })),
      count(supabase.from("achievements").select("id", { count: "exact", head: true }).not("photo", "is", null)),
      count(supabase.from("blog_posts").select("id", { count: "exact", head: true })),
      count(supabase.from("blog_posts").select("id", { count: "exact", head: true }).not("cover_image", "is", null)),
      count(supabase.from("alumni").select("id", { count: "exact", head: true })),
      count(supabase.from("alumni").select("id", { count: "exact", head: true }).not("photo", "is", null)),
      count(supabase.from("sponsors").select("id", { count: "exact", head: true })),
      count(supabase.from("sponsors").select("id", { count: "exact", head: true }).not("logo", "is", null)),
      supabase.from("site_content").select("page_key, content, featured_event_id"),
      supabase.from("audit_log").select("id, action, target_table, target_id, actor_label, created_at").order("created_at", { ascending: false }).limit(12),
    ]);

  const eventList = (events.data ?? []).map(mapEventRow);
  const content = new Map((site.data ?? []).map((r) => [r.page_key as string, r]));
  const text = (key: string) => (content.get(key)?.content as string | undefined) ?? null;
  const squadsWithPlayers = new Set((squadPlayers.data ?? []).map((r) => r.team_id as string)).size;

  // Names for the commentary: the records each audit row points at.
  const auditRows = (audit.data ?? []) as AuditRow[];
  const titles: Record<string, string> = {};
  const byTable = new Map<string, string[]>();
  for (const row of auditRows) if (row.target_table && row.target_id) byTable.set(row.target_table, [...(byTable.get(row.target_table) ?? []), row.target_id]);
  const TITLE_COLUMN: Record<string, string> = { members: "name", players: "name", teams: "name", events: "name", event_series: "name", achievements: "title", blog_posts: "title", alumni: "name", sponsors: "name", panels: "name" };
  await Promise.all(
    Array.from(byTable).map(async ([table, ids]) => {
      const column = TITLE_COLUMN[table];
      if (!column) return;
      const { data } = await supabase.from(table).select(`id, ${column}`).in("id", Array.from(new Set(ids)));
      for (const r of (data ?? []) as unknown as Record<string, string>[]) titles[r.id] = r[column];
    }),
  );

  const next = nextEvent(eventList, today);
  return {
    today,
    scoreboard: [
      { label: "Panel members", value: members, href: "/admin/dashboard/members" },
      { label: "Players", value: players, href: "/admin/dashboard/teams" },
      { label: "Squads", value: squads, href: "/admin/dashboard/teams" },
      { label: `Events ${year}`, value: eventList.filter((e) => e.date?.startsWith(year)).length, href: "/admin/dashboard/events" },
      { label: "Achievements", value: achievements, href: "/admin/dashboard/achievements" },
      { label: "Gazette stories", value: posts, href: "/admin/dashboard/blog" },
    ],
    next: next ? { event: next, days: daysUntil(next.date!, today), registration: registrationState(next, today) } : null,
    commentary: auditRows.map((row) => commentary(row, titles)),
    stands: [
      { label: "Home", href: "/admin/dashboard/home", percent: pct(filled([text("site_logo"), text("home_tagline"), text("home_badge"), (content.get("home_featured_event")?.featured_event_id as string | null) ?? null]), 4), note: "Logo, tagline, badge, featured event" },
      { label: "Events", href: "/admin/dashboard/events", percent: pct(eventList.filter((e) => e.bannerImage).length, eventList.length), note: "Events with a banner" },
      { label: "Squads", href: "/admin/dashboard/teams", percent: pct(squadsWithPlayers, squads), note: "Squads with players" },
      { label: "Members", href: "/admin/dashboard/members", percent: pct(membersWithPhoto, members), note: "Panel members with a photo" },
      { label: "About", href: "/admin/dashboard/about", percent: pct(filled(["about_hero_subtitle", "about_story_heading", "about_history", "about_mission_text", "about_vision_text", "about_core_values"].map(text)), 6), note: "Story, mission, vision, values" },
      { label: "Alumni", href: "/admin/dashboard/alumni", percent: pct(alumniWithPhoto, alumni), note: "Alumni with a photo" },
      { label: "Achievements", href: "/admin/dashboard/achievements", percent: pct(achievementsWithPhoto, achievements), note: "Achievements with a photo" },
      { label: "Gazette", href: "/admin/dashboard/blog", percent: pct(postsWithCover, posts), note: "Stories with a cover" },
      { label: "Contact", href: "/admin/dashboard/contact", percent: pct(filled(["contact_email", "contact_phone", "contact_address", "contact_hours"].map(text)), 4), note: "Email, phone, address, hours" },
      { label: "Partners", href: "/admin/dashboard/sponsors", percent: pct(partnersWithLogo, partners), note: "Partners with a logo" },
    ],
  };
}

export default async function ControlRoomPage() {
  return <ControlRoomView data={await loadControlRoom()} fitness={<NeedsAttention />} />;
}
