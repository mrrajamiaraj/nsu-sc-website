"use client";

import { PanelAlbum } from "@/components/members/album/PanelAlbum";
import type { PanelPerson } from "@/lib/members-sheet";
import { useUrlParams } from "@/lib/use-url-params";

// The Members page is static; ?member=<slug> (or the older ?person=<slug>) opens that card in
// the browser (see lib/use-url-params.ts).
export function AlbumFromUrl({ people, year }: { people: PanelPerson[]; year: string | null }) {
  const { value, key } = useUrlParams<string | null>((p) => {
    const wanted = p.get("member") || p.get("person") || "";
    return people.some((person) => person.slug === wanted) ? wanted : null;
  }, null);
  return <PanelAlbum key={key} people={people} year={year} initialMember={value} />;
}
