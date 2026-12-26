"use client";

import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, LayoutGroup } from "framer-motion";
import { AlbumCard, DISPLAY } from "@/components/members/album/Card";
import { AlbumTabs, pageId } from "@/components/members/album/AlbumTabs";
import { CardDialog } from "@/components/members/album/CardDialog";
import { Closing } from "@/components/members/album/Closing";
import { Cover } from "@/components/members/album/Cover";
import { ALBUM_PAGES, type AlbumPage, type PanelPerson } from "@/lib/members-sheet";
import { cn } from "@/lib/utils";

// Card sizes. Every card in a section is the same size; Leadership's are larger. Widths
// are shares of the row (percentages, not container units: iOS 15 and Samsung Internet 18 don't
// know those), so a row never wraps early: 5 Leadership cards in one
// centred row (max 240px), 4 per row elsewhere (max 220px), 2 per row on phones (1 once text is
// enlarged so far that two would be too narrow to read), 24px gaps.
const SIZES = {
  leadership: { li: "w-[calc((100%-1rem)/2)] min-w-[min(100%,6rem)] md:w-[min(240px,calc((100%-3rem)/3))] lg:w-[min(240px,calc((100%-6rem)/5))]", ul: "" },
  other: {
    li: "w-[calc((100%-1rem)/2)] min-w-[min(100%,6rem)] md:w-[min(220px,calc((100%-3rem)/3*0.92))] lg:w-[min(220px,calc((100%-4.5rem)/4-0.1px))]",
    ul: "lg:max-w-[calc(4*min(220px,calc((100%-6rem)/5*0.92))+4.5rem)]",
  },
};

// Keep ?member=<slug> in the address bar so an open card can be shared.
function setMemberParam(slug: string | null) {
  const url = new URL(window.location.href);
  url.searchParams.delete("person");
  if (slug) url.searchParams.set("member", slug);
  else url.searchParams.delete("member");
  window.history.replaceState(window.history.state, "", url.toString());
}

/** "The Panel Album": cover, index tabs, one album page per tier, and the opened card. */
export function PanelAlbum({ people, year, initialMember }: { people: PanelPerson[]; year: string | null; initialMember: string | null }) {
  const [open, setOpen] = useState<{ slug: string; fromAlbum: boolean } | null>(initialMember ? { slug: initialMember, fromAlbum: false } : null);
  const bySlug = useMemo(() => new Map(people.map((p) => [p.slug, p])), [people]);
  const pages = useMemo(
    () => ALBUM_PAGES.map((page) => ({ ...page, people: people.filter((p) => p.page === page.key) })).filter((page) => page.people.length > 0),
    [people],
  );

  const openCard = useCallback((person: PanelPerson, fromAlbum: boolean) => {
    setOpen({ slug: person.slug, fromAlbum });
    setMemberParam(person.slug);
  }, []);
  // The same functions every time, so opening a card doesn't draw the cover and every card again.
  const openFromDeck = useCallback((person: PanelPerson) => openCard(person, false), [openCard]);
  const openFromAlbum = useCallback((person: PanelPerson) => openCard(person, true), [openCard]);

  const close = useCallback(() => {
    const back = open?.slug ?? null;
    setOpen(null);
    setMemberParam(null);
    // Focus returns to the card the visitor opened, once it's back in its slot.
    window.setTimeout(() => document.querySelector<HTMLElement>(`[data-slug="${back}"]`)?.focus({ preventScroll: true }), 450);
  }, [open]);

  const current = open ? bySlug.get(open.slug) : undefined;
  const scope = current ? (pages.find((p) => p.key === current.page)?.people ?? []) : [];

  return (
    <LayoutGroup>
      <div className="mx-auto max-w-[1400px] px-4 md:px-6 lg:px-8">
        {/* A deck click opens the card already flipped (it isn't lifted from an album slot). */}
        <Cover year={year} people={people} onOpen={openFromDeck} />

        <AlbumTabs pages={pages.map((p) => p.key as AlbumPage)} />

        <div className="mt-8 space-y-10 pb-4">
          {pages.map((page) => (
            <section
              key={page.key}
              id={pageId(page.key)}
              aria-labelledby={`${pageId(page.key)}-title`}
              // Phones: rows of two 3:4 cards with 40px gaps, plus the heading (see .lazy-section).
              style={{ "--h": `calc(${Math.ceil(page.people.length / 2)} * ((100vw - 82px) * 2 / 3 + 40px) + 68px)` } as CSSProperties}
              className="lazy-section relative scroll-mt-[150px] rounded-[20px] border border-ink/10 bg-surface px-4 pb-10 pt-8 shadow-[inset_0_0_0_6px_rgba(245,241,232,0.025)] sm:px-6 md:pt-10 lg:px-5"
            >
              {/* The album's centre gutter. */}
              <span aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 top-6 hidden w-px bg-gradient-to-b from-transparent via-black/40 to-transparent shadow-[1px_0_0_rgba(245,241,232,0.04)] md:block" />
              <header className="relative">
                <h2 id={`${pageId(page.key)}-title`} className={cn(DISPLAY, "!text-[36px] !font-extrabold uppercase !leading-none text-ink md:!text-[44px]")}>
                  {page.title}
                </h2>
                <p className="mt-2 text-[16px] text-ink/65">{page.intro}</p>
              </header>
              <div className="relative mt-10">
                <ul className={cn("mx-auto flex flex-wrap justify-center gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12", SIZES[page.key === "leadership" ? "leadership" : "other"].ul)}>
                  {page.people.map((p, i) => (
                    <li key={p.id} className={cn("lazy-card shrink-0 [--h:calc((100vw-82px)*2/3)]", SIZES[page.key === "leadership" ? "leadership" : "other"].li)}>
                      <AlbumCard person={p} index={i} open={open?.slug === p.slug} onOpen={openFromAlbum} />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>

        <Closing />
      </div>

      <AnimatePresence>
        {current && (
          <CardDialog
            key="album-dialog"
            person={current}
            scope={scope}
            fromAlbum={open?.fromAlbum ?? false}
            onGo={(next) => {
              setOpen({ slug: next.slug, fromAlbum: false });
              setMemberParam(next.slug);
            }}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
