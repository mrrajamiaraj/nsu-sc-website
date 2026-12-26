import Image from "next/image";
import Link from "@/components/ui/WarmLink";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  DEFAULT_HERO_ALT,
  DEFAULT_HERO_PHOTO,
  DEFAULT_HERO_SRCSET,
  DEFAULT_HERO_SRCSET_PORTRAIT,
  heroFraming,
  type HeroPhoto,
} from "@/lib/home";
import type { ClubRegistration } from "@/lib/registration";

interface HeroProps {
  /** Admin "org name" (home_badge), shown as the small teal line above the club name. */
  eyebrow: string;
  /** Admin tagline (home_tagline), shown in full under the club name. */
  tagline: string;
  /** The admin's photo (home_hero_image), or the club's archive one. */
  photo: HeroPhoto;
  club: ClubRegistration;
}

// Shared button styles for the homepage: one accent fill, one outline.
export const btnAccent =
  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#3fcfca] px-7 text-base font-semibold text-[#002e2c] transition hover:bg-[#6fe0dc] active:scale-[0.98] active:bg-[#2fbab5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hi focus-visible:ring-offset-2 focus-visible:ring-offset-page";
export const btnOutline =
  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-2 border-hi/80 px-7 text-base font-semibold text-hi transition hover:border-hi hover:bg-hi/10 active:scale-[0.98] active:bg-hi/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hi focus-visible:ring-offset-2 focus-visible:ring-offset-page";

// The club collage, art-directed: the wide cut on landscape screens, the tall cut on portrait ones.
// Both keep their dark, empty side where the hero text sits (left when wide, bottom when tall).
// A plain <picture>: static files skip the image loader, so the sized copies are listed here.
function Collage() {
  return (
    <picture>
      <source media="(min-aspect-ratio: 1/1)" srcSet={DEFAULT_HERO_SRCSET} sizes="100vw" />
      <source srcSet={DEFAULT_HERO_SRCSET_PORTRAIT} sizes="100vw" />
      {/* eslint-disable-next-line @next/next/no-img-element -- art direction needs <picture>; next/image has no media sources */}
      <img
        src={DEFAULT_HERO_PHOTO}
        alt={DEFAULT_HERO_ALT}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-[right_center] [@media(max-aspect-ratio:1/1)]:object-[center_top]"
      />
    </picture>
  );
}

// Full-viewport hero with the club's name low and left. An admin photo gets two dark gradients so
// the text never sits on a busy part of the frame; the collage brings its own dark side, so it only
// needs a light fade. The bottom edge is cut on a diagonal.
export function Hero({ eyebrow, tagline, photo, club }: HeroProps) {
  return (
    <section data-theme="dark" className="grain hero-screen relative -mt-28 flex flex-col justify-end overflow-hidden [clip-path:polygon(0_0,100%_0,100%_calc(100%-56px),0_100%)]">
      {photo.custom ? (
        <>
          <Image src={photo.src} alt="" fill priority sizes="100vw" {...heroFraming(photo)} />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-page via-page/55 to-page/20" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-page/85 via-page/30 to-transparent" />
        </>
      ) : (
        <>
          <Collage />
          {/* Wide screens: the text is wider than the collage's dark side, so the nearest panels fade back. */}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-page/90 via-page/60 via-30% to-transparent to-60% [@media(max-aspect-ratio:1/1)]:hidden" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-page/85 via-transparent via-30% to-transparent [@media(max-aspect-ratio:1/1)]:hidden" />
          {/* Tall screens: the text block climbs into the collage, so the lower panels fade back instead. */}
          <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-t from-page via-page/80 via-45% to-transparent to-75% [@media(max-aspect-ratio:1/1)]:block" />
        </>
      )}

      {/* pt clears the floating navbar (it ends ~72px down) even when the text fills a short phone screen. */}
      <div className="relative mx-auto w-full max-w-6xl px-4 pb-24 pt-28 sm:pb-32 sm:pt-40">
        {/* The dark edge keeps the small teal letters readable over any part of the photos. */}
        <p className="text-[0.8125rem] font-bold uppercase tracking-[0.3em] text-accent-strong [text-shadow:0_0_2px_rgb(5_14_13),0_0_6px_rgb(5_14_13/0.95),0_0_18px_rgb(5_14_13/0.9)] sm:text-sm">{eyebrow}</p>

        {/* The no-break space keeps "Games &" together, so balanced wrapping splits the name
            evenly ("NSU Games & / Sports Club") instead of leaving "Club" on its own line. */}
        <h1 className="mt-3 text-[clamp(3rem,14vw,4.5rem)] !font-extrabold uppercase leading-[0.88] tracking-[-0.01em] text-hi [text-wrap:balance] sm:text-[5.75rem] lg:text-[7.25rem]">
          NSU Games{" "}&amp; Sports Club
        </h1>
        <p className="mt-5 max-w-xl text-lg text-ink/85 [text-wrap:pretty] sm:max-w-2xl sm:text-xl">{tagline}</p>

        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-page/70 px-3.5 py-1.5 text-sm font-medium text-hi ring-1 ring-hi/15 backdrop-blur-sm">
          <span aria-hidden className="relative flex h-2.5 w-2.5">
            {club.open && <span className="absolute inline-flex h-full w-full rounded-full bg-[#4ade80] opacity-70 md:motion-safe:animate-ping" />}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${club.open ? "bg-[#4ade80]" : "bg-ink/6"}`} />
          </span>
          {club.open ? "Sign-ups open" : club.status}
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          {club.formUrl ? (
            <a href={club.formUrl} target="_blank" rel="noopener noreferrer" className={btnAccent}>
              Join the club
              <ArrowRight aria-hidden className="h-5 w-5" />
            </a>
          ) : (
            <Link href="/contact" className={btnAccent}>
              Ask the panel
              <ArrowRight aria-hidden className="h-5 w-5" />
            </Link>
          )}
          <Link href="/events" className={btnOutline}>
            See what&rsquo;s on
          </Link>
        </div>
      </div>

      <a
        href="#live"
        className="absolute bottom-16 left-1/2 hidden min-h-[44px] min-w-[44px] -translate-x-1/2 flex-col items-center justify-center gap-1 text-xs font-medium uppercase tracking-[0.2em] text-hi/70 transition-colors hover:text-hi sm:flex"
      >
        Scroll
        <ChevronDown aria-hidden className="h-5 w-5 motion-safe:animate-bounce" />
      </a>
    </section>
  );
}
