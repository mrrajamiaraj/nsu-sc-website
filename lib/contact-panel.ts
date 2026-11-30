import { normaliseName, type CutoutFrame } from "@/lib/team-sheet";
import type { Member } from "@/lib/types";

// The panel as the Contact page header shows it: four small faces with name and role.
// Names and photos only (never personal phone numbers or email addresses).

export interface PanelPerson {
  id: string;
  name: string; // "Md Sayedul Karim Sikder"
  role: string; // "Joint Secretary"
  photo: string | null;
  frame: CutoutFrame | null;
}

/** The executive committee, in panel order (header faces). */
export function panelPeople(members: Member[], frames: Record<string, CutoutFrame>, limit = 4): PanelPerson[] {
  return members
    .filter((m) => m.tier === "Executive" && m.name.trim())
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, limit)
    .map((m) => ({
      id: m.id,
      name: normaliseName(m.name),
      role: (m.designation ?? "Panel member").replace(/(\w)-(\w)/g, "$1 $2").trim(),
      photo: m.photo,
      frame: m.photo ? (frames[m.photo] ?? null) : null,
    }));
}
