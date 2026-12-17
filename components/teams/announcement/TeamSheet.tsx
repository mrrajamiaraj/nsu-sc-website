"use client";

import { FormationBoard } from "@/components/teams/announcement/FormationBoard";
import { Dugout } from "@/components/teams/announcement/Officials";
import type { PanelPerson } from "@/lib/members-sheet";
import type { SheetGroup, SheetPerson } from "@/lib/team-sheet";

/**
 * The team sheet under the squad photo: the formation board (players by position, as kit
 * cards), then the dugout (the officials). Officials are never on the board or in its counts.
 */
export function TeamSheet({ sport, groups, officials, cards }: { sport: string; groups: SheetGroup[]; officials: SheetPerson[]; cards: Record<string, PanelPerson> }) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      {groups.length > 0 && <FormationBoard sport={sport} groups={groups} />}
      {officials.length > 0 && <Dugout officials={officials} cards={cards} />}
    </div>
  );
}
