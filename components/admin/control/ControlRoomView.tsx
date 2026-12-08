import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, CalendarClock, Pencil, Radio, Trophy, UserPlus } from "lucide-react";
import { SplitFlap } from "@/components/admin/control/SplitFlap";
import type { CommentaryLine } from "@/lib/admin/commentary";
import { standTone } from "@/lib/admin/control-room";
import type { RegistrationState } from "@/lib/events";
import type { Event } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface ControlRoomData {
  today: string;
  scoreboard: Array<{ label: string; value: number; href: string }>;
  next: { event: Event; days: number; registration: RegistrationState } | null;
  commentary: CommentaryLine[];
  stands: Array<{ label: string; href: string; percent: number; note: string }>;
}
type Data = ControlRoomData;


function Panel({ title, icon: Icon, children, className, action }: { title: string; icon: typeof Radio; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("rounded-2xl border border-hi/10 bg-surface/70 p-5", className)} aria-label={title}>
      <div className="mb-4 flex items-center gap-2">
        <Icon aria-hidden className="h-4 w-4 text-accent" />
        <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-hi">{title}</h2>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      {children}
    </section>
  );
}

function Ring({ percent }: { percent: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const tone = standTone(percent);
  return (
    <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0 -rotate-90" aria-hidden>
      <circle cx="22" cy="22" r={r} fill="none" strokeWidth="4" className="stroke-hi/10" />
      <circle
        cx="22"
        cy="22"
        r={r}
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${(percent / 100) * c} ${c}`}
        className={tone === "full" ? "stroke-accent" : tone === "good" ? "stroke-amber-300" : "stroke-[#ff9b8f]"}
      />
    </svg>
  );
}

function Stand({ stand }: { stand: Data["stands"][number] }) {
  return (
    <Link
      href={stand.href}
      title={stand.note}
      className="group flex items-center gap-3 rounded-xl border border-hi/10 bg-hi/[0.03] p-3 transition-colors hover:border-accent/40 hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Ring percent={stand.percent} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-hi">{stand.label}</span>
        <span className="block font-mono text-[11px] text-ink/55">{stand.percent}% · {stand.note}</span>
      </span>
    </Link>
  );
}

/** The Control Room dashboard. `fitness` is the Fitness check panel (server-rendered). */
export function ControlRoomView({ data, fitness, pendingRequests = 0 }: { data: Data; fitness?: ReactNode; pendingRequests?: number }) {
  const [top, middleLeft, middleRight, bottom] = [data.stands.slice(0, 4), data.stands[4], data.stands[5], data.stands.slice(6)];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">On air · {data.today}</p>
          <h1 className="font-display text-3xl font-semibold uppercase tracking-wide text-hi sm:text-4xl">Control Room</h1>
        </div>
        <p className="text-sm text-ink/60">Press {"⌘"}K / Ctrl K to jump anywhere.</p>
      </div>

      {pendingRequests > 0 && (
        <Link
          href="/admin/dashboard/team?tab=requests"
          className="flex items-center gap-4 rounded-2xl border border-accent/50 bg-accent/[0.07] p-4 transition-colors hover:bg-accent/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-base font-bold text-night-950">{pendingRequests}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-hi">
              {pendingRequests === 1 ? "1 admin request is" : `${pendingRequests} admin requests are`} waiting for you
            </span>
            <span className="block text-sm text-ink/65">Approve with the access you choose, ask for more information, or turn it down.</span>
          </span>
          <UserPlus aria-hidden className="h-5 w-5 shrink-0 text-accent" />
        </Link>
      )}

      {/* Scoreboard */}
      <section aria-label="Scoreboard" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {data.scoreboard.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-hi/10 bg-surface/70 p-4 transition-colors hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <SplitFlap value={s.value} digits={s.value > 999 ? 4 : 3} />
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/60">{s.label}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Next up */}
        <Panel title="Next up" icon={CalendarClock} className="lg:col-span-2">
          {data.next ? (
            <div>
              <p className="text-lg font-semibold text-hi">{data.next.event.name}</p>
              <p className="mt-1 text-sm text-ink/65">
                {data.next.event.date}
                {data.next.event.venue ? ` · ${data.next.event.venue}` : ""}
              </p>
              <p className="mt-4 font-display text-5xl font-semibold leading-none text-accent">
                {data.next.days <= 0 ? "Live" : data.next.days}
                {data.next.days > 0 && <span className="ml-2 text-base font-normal text-ink/60">{data.next.days === 1 ? "day to go" : "days to go"}</span>}
              </p>
              <p className="mt-3 text-sm text-ink/70">
                Registration:{" "}
                <span className={cn("font-semibold", data.next.registration === "open" ? "text-accent" : "text-ink/80")}>
                  {data.next.registration === "open" ? "open" : data.next.registration === "not-open" ? "not open yet" : "closed"}
                </span>
                {data.next.event.teamCount ? ` · ${data.next.event.teamCount} teams` : ""}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href={`/admin/dashboard/events/${data.next.event.id}/edit`} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-night-950 hover:opacity-90">
                  <Pencil aria-hidden className="h-4 w-4" /> Edit
                </Link>
                <Link href={`/admin/dashboard/events/${data.next.event.id}/edit#results`} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-hi/15 px-4 text-sm text-ink/85 hover:bg-hi/5">
                  <Trophy aria-hidden className="h-4 w-4" /> Post result
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-sm text-ink/65">
              <p>No upcoming events with a date.</p>
              <Link href="/admin/dashboard/events/new" className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-night-950">
                Create the next event
              </Link>
            </div>
          )}
        </Panel>

        {/* Match commentary */}
        <Panel
          title="Match commentary"
          icon={Radio}
          className="lg:col-span-3"
          action={
            <Link href="/admin/dashboard/audit-log" className="inline-flex items-center gap-1 text-xs text-ink/60 hover:text-hi">
              Full log <ArrowUpRight aria-hidden className="h-3 w-3" />
            </Link>
          }
        >
          {data.commentary.length === 0 ? (
            <p className="text-sm text-ink/60">No activity yet. Every change made here is logged.</p>
          ) : (
            <ol className="space-y-1">
              {data.commentary.map((line) => {
                const body = (
                  <>
                    <span className="w-[86px] shrink-0 font-mono text-[11px] text-ink/50">
                      {line.day} · {line.time}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                        line.tone === "create" ? "bg-accent" : line.tone === "delete" ? "bg-[#ff9b8f]" : line.tone === "login" ? "bg-ink/40" : "bg-amber-300",
                      )}
                    />
                    <span className="min-w-0 text-sm text-ink/85 [overflow-wrap:anywhere]">{line.text}</span>
                  </>
                );
                return (
                  <li key={line.id}>
                    {line.href ? (
                      <Link href={line.href} className="flex items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-hi/5">
                        {body}
                      </Link>
                    ) : (
                      <div className="flex items-start gap-3 px-2 py-1.5">{body}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>
      </div>

      {/* Tactics board: the public site as a stadium; each stand is a section. */}
      <Panel title="Tactics board" icon={Radio}>
        <p className="-mt-2 mb-4 text-sm text-ink/60">Each stand is a part of the public site, with how complete it is. Click one to work on it.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {top.map((s) => (
            <Stand key={s.label} stand={s} />
          ))}
          <Stand stand={middleLeft} />
          <div
            aria-hidden
            className="relative hidden min-h-[68px] overflow-hidden rounded-xl border border-accent/25 bg-[repeating-linear-gradient(90deg,rgba(63,207,202,0.10)_0_28px,rgba(63,207,202,0.05)_28px_56px)] sm:col-span-2 lg:block"
          >
            <span className="absolute inset-y-2 left-1/2 w-px bg-accent/40" />
            <span className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/40" />
            <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.3em] text-accent/80">nsusc.org</span>
          </div>
          <Stand stand={middleRight} />
          {bottom.map((s) => (
            <Stand key={s.label} stand={s} />
          ))}
        </div>
      </Panel>

      {/* Fitness check */}
      {fitness}
    </div>
  );
}
