"use client";

import { RelayPage } from "@/components/alumni/relay/RelayPage";
import type { RelayPanel } from "@/lib/alumni-relay";
import { useUrlParams } from "@/lib/use-url-params";

type Initial = { panel: string; view: "panel" | "all"; person: string | null };

// The Alumni page is static; ?panel=, ?view=all and ?person= are applied in the browser (see
// lib/use-url-params.ts). Latest panel by default.
export function RelayFromUrl({ panels, current, founded, email }: { panels: RelayPanel[]; current: string | null; founded: number; email: string }) {
  const fallback: Initial = { panel: panels[0]?.slug ?? "", view: "panel", person: null };
  const { value, key } = useUrlParams<Initial>((p) => {
    const person = p.get("person");
    const owner = person ? panels.find((x) => [...x.executives, ...x.subExecutives].some((m) => m.slug === person)) : undefined;
    const asked = p.get("panel");
    return {
      panel: panels.find((x) => x.slug === asked)?.slug ?? owner?.slug ?? fallback.panel,
      view: p.get("view") === "all" ? "all" : "panel",
      person: owner ? person : null,
    };
  }, fallback);
  return <RelayPage key={key} panels={panels} current={current} founded={founded} email={email} initial={value} />;
}
