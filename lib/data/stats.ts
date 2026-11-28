import { getAllEvents } from "@/lib/data/events";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { getSiteContent } from "@/lib/data/site-content";
import { getTeams } from "@/lib/data/teams";
import { todayInDhaka } from "@/lib/events";
import type { QuickStats } from "@/lib/types";

// Count definitions (shown on Home), counted from the same cached reads the pages use:
// - memberCount: members of the active panel only.
// - teamCount: every squad listed on /teams.
// - eventCount: every event on /events, any status.
// - foundedYear: the About page's "Established" figure (admin: About settings),
//   so Home and About can't disagree. Null when that field holds no year.
export async function getQuickStats(): Promise<QuickStats> {
  const [panel, established, teams, events] = await Promise.all([getActivePanel(), getSiteContent("about_stat_established"), getTeams(), getAllEvents()]);
  const members = panel ? await getPanelMembers(panel.id) : [];

  const foundedYear = Number(established?.match(/\b(1[89]|20)\d{2}\b/)?.[0]) || null;
  const currentYear = Number(todayInDhaka().slice(0, 4));

  return {
    memberCount: members.length,
    teamCount: teams.length,
    eventCount: events.length,
    yearsAsClub: foundedYear && foundedYear <= currentYear ? currentYear - foundedYear : null,
  };
}
