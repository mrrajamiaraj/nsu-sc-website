"use client";

import type { ComponentProps } from "react";
import type { ArchiveState } from "@/components/blog/paper/Archive";
import { Listing } from "@/components/blog/paper/Listing";
import { useUrlParams } from "@/lib/use-url-params";

const NONE: ArchiveState = { cat: "", year: "", sport: "", tag: "", page: 2 };

// /blog is static; ?cat=, ?sport=, ?year=, ?tag= and ?page= are applied in the browser (see
// lib/use-url-params.ts). Listing reads its initial state once, so it remounts when they apply.
export function ListingFromUrl(props: Omit<ComponentProps<typeof Listing>, "initial">) {
  const { value, key } = useUrlParams<ArchiveState>((p) => {
    const page = Number(p.get("page"));
    const year = p.get("year") ?? "";
    return { cat: p.get("cat") ?? "", year: /^\d{4}$/.test(year) ? year : "", sport: p.get("sport") ?? "", tag: p.get("tag") ?? "", page: Number.isInteger(page) && page >= 2 ? page : 2 };
  }, NONE);
  return <Listing key={key} {...props} initial={value} />;
}
