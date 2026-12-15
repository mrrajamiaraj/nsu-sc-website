"use client";

import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { ArrowRight, Mail, UserRound } from "lucide-react";
import { FacebookIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import { HomeStand } from "@/components/about/home-stand/HomeStand";
import type { PanelPerson } from "@/lib/about";
import type { PanelPerson as StandPerson } from "@/lib/members-sheet";
import { cn } from "@/lib/utils";



const iconLink = "flex h-9 w-9 items-center justify-center rounded-full text-ink/70 transition-colors hover:text-accent";
// The portrait cards' social row: 32px targets, 8px apart.
const cardIcon = "flex h-8 w-8 items-center justify-center rounded-full border border-hi/10 text-ink/70 transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function Links({ person, card = false }: { person: PanelPerson; card?: boolean }) {
  const cls = card ? cardIcon : iconLink;
  return (
    <span className={cn("flex items-center", card && "gap-2")}>
      {/* Executives: a message through the contact form (no email address in the page). */}
      {person.tier === "Executive" && (
        <a href={`/contact?to=${encodeURIComponent(person.firstName)}#contact-form`} aria-label={`Message ${person.name}`} className={cls}>
          <Mail aria-hidden className="h-4 w-4" />
        </a>
      )}
      {person.linkedin && (
        <a href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on LinkedIn`} className={cls}>
          <LinkedinIcon className="h-4 w-4" />
        </a>
      )}
      {person.facebook && (
        <a href={person.facebook} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on Facebook`} className={cls}>
          <FacebookIcon className="h-4 w-4" />
        </a>
      )}
    </span>
  );
}

// Large portrait: always in colour. Hover zooms the photo a touch from the bottom and lifts
// the card's background. Name, role and links each get their own line under the photo.
function Portrait({ person }: { person: PanelPerson }) {
  const hasLinks = Boolean(person.tier === "Executive" || person.linkedin || person.facebook);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl bg-surface transition-colors duration-200 hover:bg-surface-2 focus-within:bg-surface-2">
      <div data-cursor="view" className="relative aspect-[3/4] overflow-hidden">
        {person.photo ? (
          <Image
            src={person.photo}
            alt={person.name}
            fill
            sizes="(min-width: 1024px) 300px, (min-width: 360px) 50vw, 100vw"
            className="origin-bottom object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            style={{ objectPosition: "50% 20%" }}
          />
        ) : (
          <UserRound aria-hidden className="absolute inset-0 m-auto h-12 w-12 text-ink/30" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[18px] font-semibold leading-snug text-ink">{person.name}</h3>
        <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.1em] text-accent/80">{person.role}</p>
        {hasLinks && (
          <div className="mt-3">
            <Links person={person} card />
          </div>
        )}
      </div>
    </article>
  );
}

// "The panel": the people who run the club, from the current panel list.
export function ThePanel({ people, panelName, stand }: { people: PanelPerson[]; panelName: string; stand: StandPerson[] }) {
  const executives = people.filter((p) => p.tier === "Executive");
  const advisors = people.filter((p) => p.tier === "Faculty Advisor").length;
  const students = people.length - advisors;

  return (
    <section aria-labelledby="panel-heading" className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,32px)] pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="panel-heading" className="text-[44px] !font-extrabold uppercase leading-none text-ink md:text-[64px]">
            The {panelName.replace(/-/g, "–")}
          </h2>
          <p className="mt-3 text-[17px] text-ink/65">
            {students} students{advisors > 0 ? ` and ${advisors === 1 ? "a faculty advisor" : `${advisors} faculty advisors`}` : ""} run this club.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/members" className="group inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-accent underline-offset-4 hover:underline">
            Meet all members
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link href="/alumni" className="group inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-accent underline-offset-4 hover:underline">
            Our alumni
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Executive panel as portraits: 4 across on desktop, 2 on tablets and phones, 1 under 360px. */}
      <ul className="mt-10 grid grid-cols-2 gap-4 max-[359px]:grid-cols-1 sm:gap-5 lg:grid-cols-4">
        {executives.map((person) => (
          <li key={person.id}>
            <Portrait person={person} />
          </li>
        ))}
      </ul>

      {/* Everyone on the panel, seated by tier. */}
      <HomeStand people={stand} />
    </section>
  );
}
