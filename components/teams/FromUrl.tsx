"use client";

import type { ComponentProps, ReactNode } from "react";
import { RosterProvider } from "@/components/teams/announcement/RosterContext";
import { SquadSelect } from "@/components/teams/squad-select/SquadSelect";
import { TrialsBand } from "@/components/teams/squad-select/TrialsBand";
import { resolveSelection, type SportGroup } from "@/lib/squads";
import { useUrlParams } from "@/lib/use-url-params";

// The squad pages are static; ?sport=&g= and ?player= are applied in the browser (see
// lib/use-url-params.ts).

/** /teams: the squad picker and the trials band follow ?sport=&g= (default: the first sport, men). */
export function SquadsFromUrl({
  groups,
  signup,
  club,
  children,
}: {
  groups: SportGroup[];
  signup: ComponentProps<typeof SquadSelect>["signup"];
  club: ComponentProps<typeof TrialsBand>["club"];
  children?: ReactNode;
}) {
  const fallback = resolveSelection(groups);
  const { value, key } = useUrlParams((p) => resolveSelection(groups, p.get("sport") ?? undefined, p.get("g") ?? undefined), fallback);
  return (
    <>
      {groups.length > 0 && <SquadSelect key={`s${key}`} groups={groups} initial={value} signup={signup} />}
      {children}
      <TrialsBand key={`t${key}`} groups={groups} club={club} initial={value} />
    </>
  );
}

/** /teams/<squad>: ?player=<slug> opens that profile. */
export function RosterFromUrl({ people, children }: { people: ComponentProps<typeof RosterProvider>["people"]; children: ReactNode }) {
  const { value, key } = useUrlParams<string | null>((p) => p.get("player"), null);
  return (
    <RosterProvider key={key} people={people} initialPlayer={value}>
      {children}
    </RosterProvider>
  );
}
