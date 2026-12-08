import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Shirt } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapTeamRow } from "@/lib/mappers";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AdminButton, EmptyState, MetaLine, PageHeader, StatStrip, StatusChip, editFrame, shortId } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { parsePosition } from "@/lib/team-sheet";
import { teamSlug, teamSport } from "@/lib/squads";
import { cn } from "@/lib/utils";
import { deleteTeam } from "./actions";

// "The dressing room": every squad by sport, with its size and what it's missing.
export default async function AdminTeamsPage() {
  const supabase = await createClient();
  const [{ data: rows }, { data: playerRows }, { data: officialRows }] = await Promise.all([
    supabase.from("teams").select("*").order("name"),
    supabase.from("players").select("team_id, photo, position"),
    supabase.from("team_officials").select("team_id"),
  ]);
  const teams = (rows ?? []).map(mapTeamRow);
  const players = (playerRows ?? []) as { team_id: string; photo: string | null; position: string }[];
  const officials = (officialRows ?? []) as { team_id: string }[];

  const squad = (id: string) => {
    const list = players.filter((p) => p.team_id === id && !parsePosition(p.position).staff);
    return {
      count: list.length,
      noPhoto: list.filter((p) => !p.photo).length,
      captain: list.some((p) => parsePosition(p.position).captain === "C"),
      officials: officials.filter((o) => o.team_id === id).length,
    };
  };

  const bySport = new Map<string, typeof teams>();
  for (const t of teams) {
    const { sport } = teamSport(t);
    bySport.set(sport, [...(bySport.get(sport) ?? []), t]);
  }
  const sports = Array.from(bySport.entries()).sort(([a], [b]) => a.localeCompare(b));
  const athletes = players.filter((p) => !parsePosition(p.position).staff);

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / Squads / Teams"
          title="The"
          outline="Dressing room"
          subline="Every squad by sport. Open one to edit its photo, officials and players."
          actions={
            <IfCan creates="team">
              <AdminButton href="/admin/dashboard/teams/new" icon={Plus}>
                New squad
              </AdminButton>
            </IfCan>
          }
        />
        <StatStrip
          stats={[
            { label: "Squads", value: teams.length },
            { label: "Sports", value: bySport.size },
            { label: "Players", value: athletes.length },
            { label: "Players without photos", value: athletes.filter((p) => !p.photo).length, tone: "warn" },
          ]}
        />
      </div>

      {teams.length === 0 ? (
        <EmptyState
          icon={Shirt}
          sentence="No squads yet. Add the first one, e.g. Football Male."
          action={
            <IfCan creates="team">
              <AdminButton href="/admin/dashboard/teams/new" icon={Plus}>
                New squad
              </AdminButton>
            </IfCan>
          }
        />
      ) : (
        <div className="space-y-8">
          {sports.map(([sport, list]) => (
            <section key={sport}>
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55">
                {sport} · {list.length} squad{list.length === 1 ? "" : "s"}
              </h2>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((team) => {
                  const s = squad(team.id);
                  const { gender } = teamSport(team);
                  const href = `/admin/dashboard/teams/${team.id}/edit`;
                  return (
                    <li key={team.id} className={cn("group overflow-hidden rounded-[14px] border border-hi/[0.08] bg-surface shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)]", editFrame)}>
                      <Link href={href} className="relative block aspect-[16/9] bg-surface-2">
                        {team.bannerImage ? (
                          <Image src={team.bannerImage} alt="" fill sizes="(min-width: 1280px) 24rem, (min-width: 640px) 45vw, 90vw" className="object-cover" />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink/40">No team photo</span>
                        )}
                        <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 to-transparent" />
                        <span className="absolute bottom-3 left-4 font-display text-[24px] font-extrabold uppercase leading-[0.9] text-white">
                          {sport}
                          {gender && <span className="block text-[#3fcfca]">{gender === "men" ? "Men" : "Women"}</span>}
                        </span>
                      </Link>
                      <div className="p-4">
                        <div className="flex flex-wrap gap-1.5">
                          {!team.bannerImage && <StatusChip status="warning">No photo</StatusChip>}
                          {s.count > 0 && !s.captain && <StatusChip status="warning">No captain</StatusChip>}
                          {s.officials === 0 && <StatusChip status="draft">No officials</StatusChip>}
                          {s.noPhoto > 0 && <StatusChip status="warning">{s.noPhoto} without photos</StatusChip>}
                        </div>
                        <MetaLine
                          className="mt-3"
                          items={[`${s.count} player${s.count === 1 ? "" : "s"}`, `${s.officials} official${s.officials === 1 ? "" : "s"}`, `/teams/${teamSlug(team)}`, `ID ${shortId(team.id)}`]}
                        />
                        <div className="mt-4 flex items-center gap-2">
                          <Link
                            href={href}
                            aria-label={`Edit ${team.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <ConfirmDeleteButton action={deleteTeam.bind(null, team.id)} itemLabel={team.name} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
