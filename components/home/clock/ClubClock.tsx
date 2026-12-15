import { TodayAtClub } from "@/components/home/clock/TodayAtClub";
import type { ClockData } from "@/lib/club-clock";

// "Today at NSU SC": the club clock and today's panel, between the hero and the latest result.
// `renderedAt` is the server's clock at render time; the client takes over from it.
export function ClubClock({ data, renderedAt, logoUrl }: { data: ClockData; renderedAt: number; logoUrl: string | null }) {
  return (
    <section aria-labelledby="today-heading" className="lazy-section [--h:870px] overflow-x-clip bg-page py-16 text-hi sm:py-20">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-accent/80">Club clock · Dhaka time</p>
        <h2 id="today-heading" className="mt-2 text-[40px] !font-extrabold uppercase leading-none text-hi">
          Today at NSU SC
        </h2>
        <TodayAtClub data={data} renderedAt={renderedAt} logoUrl={logoUrl} />
      </div>
    </section>
  );
}
