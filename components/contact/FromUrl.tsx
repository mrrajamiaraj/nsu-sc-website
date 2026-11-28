"use client";

import type { ComponentProps } from "react";
import { ContactPanel } from "@/components/contact/ContactPanel";
import { parseContactTopic, type ContactTopic } from "@/lib/contact";
import { useUrlParams } from "@/lib/use-url-params";

type Initial = { topic: ContactTopic | null; squad: string; greeting: string };
const NONE: Initial = { topic: null, squad: "", greeting: "" };

// The Contact page is static; ?topic=, ?squad= and ?to=<name> ("Message <name>" links) fill
// the form in the browser (see lib/use-url-params.ts).
export function ContactPanelFromUrl(props: Omit<ComponentProps<typeof ContactPanel>, "initialTopic" | "initialSquad" | "initialGreeting">) {
  const { value, key } = useUrlParams<Initial>((p) => {
    const squad = p.get("squad") ?? "";
    const to = (p.get("to") ?? "").replace(/[^A-Za-zÀ-ɏঀ-৿\s.'-]/g, "").trim().slice(0, 40);
    return {
      topic: parseContactTopic(p.get("topic") ?? undefined),
      squad: props.teams.some((team) => team.name === squad) ? squad : "",
      greeting: to ? `Hi ${to}, ` : "",
    };
  }, NONE);
  return <ContactPanel key={key} {...props} initialTopic={value.topic} initialSquad={value.squad} initialGreeting={value.greeting} />;
}
