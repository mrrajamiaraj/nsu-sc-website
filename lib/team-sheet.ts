import { slugify } from "@/lib/squads";
import { httpsUrl } from "@/lib/safe-url";
import type { Player, TeamOfficial } from "@/lib/types";

// "Team announcement": one squad as a role-grouped team sheet. Built on the server from the
// roster; role text is normalised to one Title Case vocabulary and staff are kept apart
// from the players (and from the athlete count).

/** Where the person sits inside a transparent cut-out, as fractions of the image. */
export interface CutoutFrame {
  ratio: number; // image width / height
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SheetLink {
  key: "facebook" | "email" | "phone";
  href: string;
}

export interface SheetPerson {
  id: string;
  slug: string;
  name: string;
  role: string | null; // "Right-Arm Batter"; null when not on record
  mark: string; // short code behind the card when there's no number: "RAB", "AR", "L"
  number: string | null;
  group: string; // "Batters"
  captain: "C" | "VC" | null;
  photo: string | null;
  frame: CutoutFrame | null;
  bio: string | null;
  links: SheetLink[];
}

export interface SheetGroup {
  key: string; // "batters"
  label: string;
  people: SheetPerson[];
}

// ---- Vocabulary

const WORD_FIX: [RegExp, string][] = [
  [/\bbats(wo)?man\b/gi, "Batter"],
  [/\b(right|left)[\s-]*arm\b/gi, "$1-Arm"],
  [/\ball[\s-]*round(er)?\b(\s+player)?/gi, "All-Rounder"],
  [/\bwicket[\s-]*keeper\b/gi, "Wicket-Keeper"],
  [/\bcounter[\s-]*attacker\b/gi, "Counter-Attacker"],
  [/\bsingles player\b/gi, "Singles"],
  [/\bdoubles player\b/gi, "Doubles"],
];

const SMALL = new Set(["of", "and", "the"]);
const titleWord = (word: string, i: number) =>
  word
    .split("-")
    .map((part) => (/^\(?[A-Z]{1,3}\)?$/.test(part) ? part : !i && SMALL.has(part.toLowerCase()) ? part : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()))
    .join("-");

export function titleCase(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .map((word, i) => (i > 0 && SMALL.has(word.toLowerCase()) ? word.toLowerCase() : titleWord(word, i)))
    .join(" ");
}

// "MD SAYEDUL KARIM SIKDER" -> "Md. Sayedul Karim Sikder"; mixed-case names keep their
// capitals. The "Md." / "Mst." prefix always gets its full stop.
export function normaliseName(name: string): string {
  const clean = name.replace(/\s+/g, " ").trim();
  const cased = /[a-z]/.test(clean) ? clean : titleCase(clean.toLowerCase());
  return cased.replace(/\b(Md|Mst|Mohd)\b\.?\s*/g, "$1. ").trim();
}

const MARKS: Record<string, string> = {
  "Right-Arm Batter": "RAB",
  "Left-Arm Batter": "LAB",
  "Left-Arm Orthodox Spinner": "LOS",
  "All-Rounder": "AR",
  "Fast Bowler": "FB",
  Bowler: "B",
  "Wicket-Keeper": "WK",
};

function markFor(role: string | null, code: string | null): string {
  if (code) return code;
  if (role && MARKS[role]) return MARKS[role];
  // No position on record: nothing behind the player rather than their initials.
  if (!role) return "";
  return role
    .split(/[\s-]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .map((w) => w[0].toUpperCase())
    .join("")
    .slice(0, 3);
}

// ---- Role groups per sport, in team-sheet order.

type GroupRule = { key: string; label: string; match: RegExp };

const GROUPS: Record<string, GroupRule[]> = {
  cricket: [
    // Keepers first in the matching (a "Wicket-Keeper Batter" is a keeper), second on the sheet.
    { key: "batters", label: "Batters", match: /^(?!.*keeper).*(batter|opener)/i },
    { key: "wicketkeepers", label: "Wicketkeepers", match: /keeper/i },
    { key: "all-rounders", label: "All-Rounders", match: /all-rounder/i },
    { key: "bowlers", label: "Bowlers", match: /bowl|spin|seam|pace/i },
  ],
  football: [
    { key: "goalkeepers", label: "Goalkeepers", match: /goal\s*keeper|keeper/i },
    { key: "defenders", label: "Defenders", match: /back|defender|sweeper/i },
    { key: "midfielders", label: "Midfielders", match: /midfield/i },
    { key: "forwards", label: "Forwards", match: /striker|forward|wing|attack/i },
  ],
  volleyball: [
    { key: "setters", label: "Setters", match: /setter/i },
    { key: "hitters", label: "Outside & Opposite Hitters", match: /outside|opposite/i },
    { key: "middle-blockers", label: "Middle Blockers", match: /middle/i },
    { key: "liberos", label: "Liberos", match: /libero/i },
    { key: "defensive-specialists", label: "Defensive Specialists", match: /defensive/i },
  ],
};
GROUPS.futsal = GROUPS.football;
GROUPS.basketball = [
  { key: "guards", label: "Guards", match: /guard/i },
  { key: "forwards", label: "Forwards", match: /forward/i },
  { key: "centres", label: "Centres", match: /cent(er|re)/i },
];

const PLAYERS: GroupRule = { key: "players", label: "Players", match: /.*/ };

const STAFF = /coach|manager|physio|trainer|analyst/i;

/** Parse the roster's free-text position: "Captain, Libero (L) · #19", "ALL ROUNDER", "Team Manager". */
export function parsePosition(position: string) {
  const numberMatch = position.match(/·\s*#\s*([0-9]+)/);
  const withoutNumber = position.replace(/\s*·\s*#.*$/, "").trim();
  const parts = withoutNumber.split(",").map((p) => p.trim()).filter(Boolean);
  const captaincy = parts.find((p) => /captain/i.test(p));
  const rest = parts.filter((p) => p !== captaincy);
  // One position per player: the first of "Attacker / Offensive Player / All-Round Player".
  const first = rest[0]?.split(/\s+\/\s+/)[0]?.trim() ?? "";
  const code = first.match(/\(([A-Za-z]{1,3})\)$/)?.[1]?.toUpperCase() ?? null;
  let role = first.replace(/\s*\([^)]*\)$/, "");
  for (const [pattern, replacement] of WORD_FIX) role = role.replace(pattern, replacement);
  role = role ? titleCase(role) : "";
  return {
    role: role || null,
    code,
    number: numberMatch ? String(Number(numberMatch[1])) : null,
    captain: captaincy ? (/vice/i.test(captaincy) ? ("VC" as const) : ("C" as const)) : null,
    staff: STAFF.test(withoutNumber),
  };
}

// Public profiles link to Facebook only. Emails and phone numbers are personal data and never
// go into a page (security/REPORT.md, S-02); a member's chosen contacts are on their card.
function linksOf(person: { facebook?: string | null }): SheetLink[] {
  const href = httpsUrl(person.facebook);
  return href ? [{ key: "facebook", href }] : [];
}

// Club write-ups like "NSU MAIN CRICKET TEAM PLAYER" or "." say nothing about the player.
export const usefulBio = (bio: string) => (bio.trim().length >= 30 && !/main\s+.*team\s+(player|manager)/i.test(bio) ? bio.trim() : null);

/** Where a role sits among the officials: Team Manager, Coach, Team In-Charge, the rest. */
export const officialRank = (role: string | null) =>
  /manager/i.test(role ?? "") ? 0 : /coach/i.test(role ?? "") ? 1 : /in-?\s*charge/i.test(role ?? "") ? 2 : 3;

export interface TeamSheet {
  groups: SheetGroup[];
  players: SheetPerson[]; // team-sheet order; officials are never counted as players
  staff: SheetPerson[]; // the officials, in officialRank order
  captain: SheetPerson | null;
}

export function buildTeamSheet(
  sportSlug: string,
  roster: Player[],
  officials: TeamOfficial[],
  frames: Record<string, CutoutFrame>,
): TeamSheet {
  const rules = GROUPS[sportSlug] ?? [PLAYERS];
  const used = new Set<string>();
  const slugOf = (name: string) => {
    let slug = slugify(name) || "player";
    for (let n = 2; used.has(slug); n++) slug = `${slugify(name)}-${n}`;
    used.add(slug);
    return slug;
  };

  const players: SheetPerson[] = [];
  const staff: SheetPerson[] = [];

  for (const p of roster) {
    const parsed = parsePosition(p.position);
    const name = normaliseName(p.name);
    const base = {
      id: p.id,
      slug: slugOf(name),
      name,
      number: parsed.number,
      captain: parsed.staff ? null : parsed.captain,
      photo: p.photo,
      frame: p.photo ? (frames[p.photo] ?? null) : null,
      bio: usefulBio(p.bio),
      links: linksOf(p),
    };
    if (parsed.staff) {
      staff.push({ ...base, role: parsed.role, mark: markFor(parsed.role, null), group: "Officials" });
      continue;
    }
    const rule = parsed.role ? rules.find((r) => r.match.test(parsed.role ?? "")) : undefined;
    // A captain with no position on record leads the sheet on their own.
    const group = rule?.label ?? (parsed.captain ? "Captain" : rules === GROUPS[sportSlug] ? "Squad" : PLAYERS.label);
    players.push({ ...base, role: parsed.role, mark: markFor(parsed.role, parsed.code), group });
  }

  // The squad's officials (team_officials, already in role and admin order). A member's id is
  // the card's id, so the page can open their members album card. Anyone still typed into
  // the roster as an official follows, unless they're already listed.
  const fromRoster = staff.splice(0, staff.length);
  const known = new Set<string>();
  for (const o of officials) {
    const name = normaliseName(o.name);
    known.add(name.toLowerCase());
    staff.push({
      id: o.memberId ?? o.id,
      slug: slugOf(name),
      name,
      role: o.role,
      mark: markFor(o.role, null),
      number: null,
      group: "Officials",
      captain: null,
      photo: o.photo,
      frame: o.photo ? (frames[o.photo] ?? null) : null,
      bio: null,
      links: o.member ? linksOf(o.member) : [],
    });
  }
  staff.push(...fromRoster.filter((s) => !known.has(s.name.toLowerCase())));
  // Team Manager, then Coach, then Team In-Charge, then any other role; the order on record
  // is kept within a role.
  staff.sort((a, b) => officialRank(a.role) - officialRank(b.role));

  const order = ["Captain", ...rules.map((r) => r.label), "Squad", PLAYERS.label];
  const labels = Array.from(new Set(order)).filter((label) => players.some((p) => p.group === label));
  const groups = labels.map((label) => ({ key: slugify(label), label, people: players.filter((p) => p.group === label) }));
  const ordered = groups.flatMap((g) => g.people);

  return {
    groups,
    players: ordered,
    staff,
    captain: ordered.find((p) => p.captain === "C") ?? null,
  };
}

/** Line-up order for the hero: captain in the centre, the rest alternating outward. */
export function lineupOrder(players: SheetPerson[]): SheetPerson[] {
  const captain = players.find((p) => p.captain === "C");
  // Players without a photo stand at the ends, so the centre of the poster is all faces.
  const rest = players.filter((p) => p !== captain).sort((a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)));
  const left: SheetPerson[] = [];
  const right: SheetPerson[] = [];
  rest.forEach((p, i) => (i % 2 === 0 ? right : left).push(p));
  return [...left.reverse(), ...(captain ? [captain] : []), ...right];
}

/**
 * The squad photo's rows, each left to right. Up to 9 players stand in one row. From 10, two
 * rows like a real team photo: the front row is half the squad (rounded up) with the captain
 * in its centre; the back row is the rest, earlier on the team sheet (keepers and defenders
 * stand at the back). Players without a photo end up at the ends of their row.
 */
export function squadPhotoRows(players: SheetPerson[]): { back: SheetPerson[]; front: SheetPerson[] } {
  if (players.length <= 9) return { back: [], front: lineupOrder(players) };
  const captain = players.find((p) => p.captain === "C");
  const rest = players.filter((p) => p !== captain).sort((a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)));
  const backCount = Math.floor(players.length / 2);
  return { back: lineupOrder(rest.slice(0, backCount)), front: lineupOrder([...(captain ? [captain] : []), ...rest.slice(backCount)]) };
}

/** "Md. Faiyaz Tahsin" -> first "Md. Faiyaz", last "Tahsin" (the name printed on the shirt). */
export function splitName(name: string): { first: string; last: string } {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return { first: "", last: words[0] ?? "" };
  return { first: words.slice(0, -1).join(" "), last: words[words.length - 1] };
}

/** "#21 Shahjalal Sizan, Striker, captain": one line that says who a player is. */
export function playerLabel(p: Pick<SheetPerson, "name" | "number" | "role" | "captain">): string {
  return [`${p.number ? `#${p.number} ` : ""}${p.name}`, p.role, p.captain === "C" ? "captain" : p.captain === "VC" ? "vice-captain" : null].filter(Boolean).join(", ");
}

const DEFAULT_FRAME: CutoutFrame = { ratio: 1.6, x: 0.25, y: 0.1, w: 0.5, h: 0.9 };

/** The image's box for `cutoutStyle`, as fractions of the parent box. */
function cutoutBox(frame: CutoutFrame | null, boxRatio: number, fill: number, maxWidth: number, align: "bottom" | "top", topPad: number) {
  const f = frame ?? DEFAULT_FRAME;
  // Image height as a fraction of box height.
  let height = fill / f.h;
  const personWidth = f.w * height * f.ratio; // in box heights
  if (align === "bottom" && personWidth > maxWidth * boxRatio) height *= (maxWidth * boxRatio) / personWidth;
  const width = (height * f.ratio) / boxRatio; // in box widths
  const top = align === "top" ? topPad - f.y * height : 1 - (f.y + f.h) * height;
  return { f, height, width, top, left: 0.5 - (f.x + f.w / 2) * width };
}

/**
 * Position a cut-out inside a box so the person is centred and fills `fill` of the box height
 * (capped so very wide poses don't overflow by more than `maxWidth`). Bottom-aligned by
 * default; `align: "top"` puts the top of the head `topPad` below the top edge instead, for
 * head-and-shoulders crops in small round portraits. Returns the image's box as percentages.
 */
export function cutoutStyle(frame: CutoutFrame | null, boxRatio: number, fill = 0.92, maxWidth = 1.25, align: "bottom" | "top" = "bottom", topPad = 0.1) {
  const b = cutoutBox(frame, boxRatio, fill, maxWidth, align, topPad);
  return {
    height: `${b.height * 100}%`,
    width: `${b.width * 100}%`,
    top: `${b.top * 100}%`,
    left: `${b.left * 100}%`,
  };
}

/**
 * Where a bottom-aligned cut-out's left shoulder (the viewer's right) sits in its box, as
 * fractions: for the captain's armband. Estimated from the person's frame, so it follows wide
 * and narrow poses alike.
 */
export function shoulderPoint(frame: CutoutFrame | null, boxRatio: number, fill = 0.92, maxWidth = 1.25) {
  const b = cutoutBox(frame, boxRatio, fill, maxWidth, "bottom", 0);
  const left = b.left + b.f.x * b.width;
  const top = b.top + b.f.y * b.height;
  return { x: Math.min(0.9, left + b.f.w * b.width * 0.78), y: Math.max(0.08, top + b.f.h * b.height * 0.26) };
}
