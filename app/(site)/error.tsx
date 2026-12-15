"use client";

import Link from "@/components/ui/WarmLink";
import { RotateCcw } from "lucide-react";

// A public page failed to load (usually the database didn't answer). Same frame as the site;
// one try-again button and a way home. The error id helps the panel find it in the logs.
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto max-w-[1280px] px-6 pb-24 pt-16 lg:px-8 lg:pt-24">
      <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.18em] text-accent/80">Something went wrong</p>
      <h1 className="mt-3 text-[clamp(3rem,1.8rem+6vw,7rem)] !font-extrabold uppercase leading-[0.9] text-ink">
        Stoppage time.
        <span className="block text-transparent [-webkit-text-stroke:2px_rgb(var(--c-accent))]">Try again.</span>
      </h1>
      <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-ink/70">
        This page didn&rsquo;t load. It&rsquo;s usually a slow connection to our database; try again in a moment. If it keeps happening, tell the panel
        {error.digest ? (
          <>
            {" "}
            and quote <span className="font-mono text-[15px] text-ink">{error.digest}</span>
          </>
        ) : null}
        .
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#3fcfca] px-7 text-[16px] font-semibold text-[#002e2c] transition hover:bg-[#6fe0dc]"
        >
          <RotateCcw aria-hidden className="h-5 w-5" />
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[52px] items-center justify-center rounded-full border-2 border-ink/80 px-7 text-[16px] font-semibold text-ink transition hover:-translate-y-0.5 hover:border-ink hover:bg-hi/10"
        >
          Back to the home page
        </Link>
        <Link href="/contact" className="inline-flex min-h-[52px] items-center justify-center px-2 text-[16px] font-semibold text-accent underline-offset-4 hover:underline">
          Tell the panel
        </Link>
      </div>
    </section>
  );
}
