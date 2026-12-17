"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, OctagonX, RotateCcw } from "lucide-react";
import { FlapClock } from "@/components/launch/FlapClock";
import { useCalm, useLaunch, useSeconds } from "@/components/launch/use-launch";
import { useStepUp } from "@/components/admin/team/StepUp";
import { AdminButton, Card, PageHeader, buttonClass } from "@/components/admin/ui/Backstage";
import { launchAt, partsUntil, type LaunchMode, type LaunchState } from "@/lib/launch/state";
import type { LaunchEvent, LaunchResult, LaunchSettings, LaunchStatus } from "@/lib/launch/control";
import { PREVIEW_HINT_COOKIE } from "@/lib/launch/preview";
import { GoButton } from "./GoButton";
import { LAUNCH_EVENT } from "./LaunchLight";
import { Monitor } from "./Monitor";
import { Preflight } from "./Preflight";
import { ResetDialog } from "./ResetDialog";
import { Settings } from "./Settings";
import { StageCard } from "./StageCard";
import { dhakaShort, dhakaTime, inPlainWords } from "./words";
import s from "./control.module.css";

const STATUS_MS = 5000;
const MODES: LaunchMode[] = ["hold", "standby", "launching", "live"];
const SAYS: Record<LaunchMode, string> = { hold: "The countdown is running.", standby: "Standing by for GO LIVE.", launching: "The launch is running.", live: "The site is live." };
const LOST = "No answer from the server. Check your connection: the lamps show what really happened.";

export interface LaunchActions {
  arm: () => Promise<LaunchResult>;
  go: () => Promise<LaunchResult>;
  abort: () => Promise<LaunchResult>;
  reset: (targetAt: string | null) => Promise<LaunchResult>;
  rehearse: () => Promise<LaunchResult>;
  save: (settings: LaunchSettings) => Promise<LaunchResult>;
  preview: () => Promise<LaunchResult>;
}

export function LaunchControl({
  initial,
  serverNow,
  routes,
  origin,
  actions,
  statusUrl = "/api/admin/launch",
}: {
  initial: LaunchState;
  serverNow: number;
  routes: string[];
  origin: string;
  actions: LaunchActions;
  statusUrl?: string;
}) {
  const reduce = useCalm();
  const { state, mode, linked, synced, now, apply } = useLaunch({ initial, serverNow, kind: null });
  const left = useSeconds(Date.parse(state.target_at), now, serverNow);
  const count = useSeconds(mode === "launching" ? launchAt(state) : null, now, serverNow);
  const { ask, dialog } = useStepUp("The launch needs a fresh code.");
  const [busy, setBusy] = useState<"go" | "abort" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  // The clock on screen, once a second. (The server's time until the page has started.)
  const [tick, setTick] = useState(serverNow);
  useEffect(() => {
    setTick(now());
    const timer = window.setInterval(() => setTick(now()), 1000);
    return () => window.clearInterval(timer);
  }, [now]);

  // ---- Screens, history and the gate's copy
  const [status, setStatus] = useState<LaunchStatus | null>(null);
  const look = useCallback(async () => {
    const next = await fetch(statusUrl, { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<LaunchStatus>) : null))
      .catch(() => null);
    if (next) setStatus(next);
  }, [statusUrl]);
  const sync = useCallback(async () => {
    await fetch(statusUrl, { method: "POST" }).catch(() => null);
    await look();
  }, [statusUrl, look]);
  useEffect(() => {
    void look();
    const timer = window.setInterval(() => !document.hidden && void look(), STATUS_MS);
    return () => window.clearInterval(timer);
  }, [look]);
  // Any change, from here or another admin's screen: the rail's light and the history follow.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(LAUNCH_EVENT, { detail: state }));
    const timer = window.setTimeout(() => void look(), 300);
    return () => window.clearTimeout(timer);
  }, [state, look]);
  // The gate's copy fell behind (Vercel was slow when a button was pressed): write it again.
  const behind = status?.mirror === "behind";
  useEffect(() => {
    if (behind) void sync();
  }, [behind, sync]);

  // ---- The buttons
  /** Null when it worked, "" when it stopped to ask for a code (then `again` runs), else the reason. */
  const send = useCallback(
    async (action: () => Promise<LaunchResult>, again?: () => void): Promise<string | null> => {
      const r = await action().catch((): LaunchResult => ({ error: LOST }));
      if (r.stepUp) {
        ask(() => again?.());
        return "";
      }
      if (r.state) apply(r.state);
      return r.error ?? null;
    },
    [ask, apply],
  );
  const press = async (which: "go" | "abort") => {
    setBusy(which);
    setError(null);
    // No `again` for GO: entering a code must never launch by itself. Lift the cover again.
    const problem = await send(actions[which]);
    setBusy(null);
    if (problem) setError(problem);
  };
  const arm = async () => {
    setError(null);
    const problem = await send(actions.arm);
    if (problem) setError(problem);
    return problem === null;
  };

  const [previewing, setPreviewing] = useState(false);
  useEffect(() => setPreviewing(document.cookie.includes(`${PREVIEW_HINT_COOKIE}=1`)), []);
  const startPreview = async () => {
    const problem = await send(actions.preview);
    if (problem === null) setPreviewing(true);
    return problem;
  };
  const openPreview = async () => {
    setError(null);
    if (mode === "live") {
      window.open("/", "_blank", "noopener");
      return;
    }
    // Opened before waiting, or the browser blocks it as a pop-up.
    const tab = window.open("about:blank", "_blank");
    const problem = await startPreview();
    if (problem !== null) {
      tab?.close();
      setError(problem);
    } else if (tab) tab.location.href = "/";
  };
  const endPreview = async () => {
    await fetch("/api/launch/preview", { method: "DELETE" }).catch(() => null);
    setPreviewing(false);
  };

  const lastGo = status?.events.find((e) => e.action === "go") ?? null;
  const latest = status?.events[0];
  const screens = status?.screens;
  const open = screens ? screens.public + screens.stage : 0;
  const running = mode === "launching";

  return (
    <div className="pb-12">
      <PageHeader
        eyebrow="Super Admin"
        title="Launch"
        outline="Control"
        subline="Puts the countdown in front of the public site, starts the launch on every screen at once, and brings the countdown back as often as you need."
        actions={
          <>
            {previewing && mode !== "live" && (
              <AdminButton variant="ghost" icon={EyeOff} onClick={() => void endPreview()}>
                End preview
              </AdminButton>
            )}
            <AdminButton variant="secondary" icon={Eye} onClick={() => void openPreview()}>
              Preview site
            </AdminButton>
          </>
        }
      />

      {/* The console: always dark, like the stadium's own hardware. */}
      <section data-theme="dark" data-mode={mode} aria-label="Launch console" className={s.console}>
        <div className={s.lamps}>
          {MODES.map((m) => (
            <span key={m} className={s.lamp} data-lamp={m} data-on={mode === m ? "" : undefined}>
              <i aria-hidden />
              {m}
            </span>
          ))}
          <span className={s.screens}>
            {!screens ? (
              "Counting screens…"
            ) : (
              <>
                <b>{open}</b> {open === 1 ? "screen" : "screens"} connected
                {screens.stage > 0 && ` · ${screens.stage} on stage${screens.stage_linked === screens.stage ? ", linked" : ""}`}
              </>
            )}
          </span>
        </div>
        <p role="status" className="sr-only">
          {SAYS[mode]}
        </p>

        <div className={s.deck}>
          <div className="min-w-0">
            {running ? (
              <>
                <p className={s.over}>Going live in</p>
                <p className={s.count} key={count} aria-hidden>
                  {Math.max(1, count)}
                </p>
              </>
            ) : mode === "live" ? (
              <Live state={state} last={lastGo} />
            ) : (
              <>
                <p className={s.over}>{mode === "standby" ? "It's time. Every screen is waiting for you." : state.auto_launch ? "Goes live by itself in" : "Countdown"}</p>
                <div className={s.clock}>
                  <FlapClock parts={partsUntil(left * 1000, 0)} still={reduce} />
                </div>
                <p className="mt-4 text-[15px] font-medium text-hi">{inPlainWords(state.target_at, tick)}</p>
                {latest?.action === "abort" && <p className="mt-1 text-[13px] text-[#FBBF24]">The last launch was stopped at {dhakaTime(latest.created_at, true)}. You can go again at any time.</p>}
              </>
            )}
            {error && (
              <p role="alert" className="mt-4 max-w-xl rounded-[10px] border border-[#F87171]/40 bg-[#F87171]/10 px-3.5 py-2.5 text-[14px] text-[#FCA5A5]">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col items-center">
            {running ? (
              <button type="button" disabled={busy === "abort"} onClick={() => void press("abort")} className={s.abort}>
                <OctagonX aria-hidden />
                {busy === "abort" ? "Stopping" : "Abort"}
              </button>
            ) : mode === "live" ? (
              <div className="flex max-w-[270px] flex-col items-center text-center">
                <button type="button" onClick={() => setResetOpen(true)} className={buttonClass(state.launch_count > 0 ? "secondary" : "primary")}>
                  <RotateCcw aria-hidden className="h-4 w-4" />
                  {state.launch_count > 0 ? "Reset to countdown" : "Start the countdown"}
                </button>
                <p className="mt-3 text-[13px] leading-snug text-ink/65">
                  {state.launch_count > 0 ? "To go live again, reset first. Every open screen returns to the countdown, and GO LIVE is ready again." : "Every public page then shows the countdown until you press GO LIVE."}
                </p>
              </div>
            ) : (
              <>
                <GoButton onArm={arm} onGo={() => void press("go")} busy={busy === "go"} />
                <button type="button" onClick={() => setResetOpen(true)} className={buttonClass("ghost", "sm")}>
                  <RotateCcw aria-hidden className="h-4 w-4" /> Restart the countdown
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
        <div className="min-w-0 space-y-6">
          <Monitor number="01" canRehearse={!running} />
          <Preflight number="03" mode={mode} linked={linked} synced={synced} status={status} routes={routes} now={tick} clock={now} onPreview={startPreview} onSync={() => void sync()} />
        </div>
        <div className="min-w-0 space-y-6">
          <Settings number="02" state={state} locked={running} now={tick} onSave={(settings) => send(() => actions.save(settings))} />
          <StageCard number="04" screens={screens ?? null} origin={origin} canRehearse={!running} onRehearse={() => send(actions.rehearse)} />
          <History number="05" events={status?.events ?? null} />
        </div>
      </div>

      <ResetDialog open={resetOpen} state={state} now={tick} onClose={() => setResetOpen(false)} onReset={(target, again) => send(() => actions.reset(target), again)} />
      {dialog}
    </div>
  );
}

function Live({ state, last }: { state: LaunchState; last: LaunchEvent | null }) {
  const alone = !state.launch_at && state.mode !== "live" && state.auto_launch;
  let line = "No countdown has run yet.";
  if (alone) line = `Launched by itself at ${dhakaTime(state.target_at, true)}.`;
  else if (state.launch_at) {
    line = `Launched ${dhakaTime(state.launch_at, true)}`;
    if (last?.admin_name) line += ` by ${last.admin_name}`;
    if (last) line += ` · ${last.screens} ${last.screens === 1 ? "screen was" : "screens were"} watching`;
  }
  return (
    <>
      <p className={s.over}>{state.launch_count > 1 ? `Launch ${state.launch_count}` : "Visitors see the normal site"}</p>
      <p className={s.live}>Site is live</p>
      <p className="mt-3 text-[15px] text-ink/80">{line}</p>
    </>
  );
}

const DID: Record<LaunchEvent["action"], string> = { go: "GO LIVE", abort: "Aborted", reset: "Countdown put up", settings: "Settings changed", rehearse: "Rehearsal" };

function History({ events, number }: { events: LaunchEvent[] | null; number: string }) {
  return (
    <Card number={number} label="History" title="Every press">
      {!events ? (
        <p className="text-[14px] text-ink/60">Loading…</p>
      ) : events.length === 0 ? (
        <p className="text-[14px] text-ink/60">Nothing yet. Every launch, stop and reset is listed here.</p>
      ) : (
        <ol className="max-h-[320px] divide-y divide-hi/[0.07] overflow-y-auto pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" tabIndex={0} aria-label="Launch history">
          {events.map((e) => (
            <li key={e.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 first:pt-0">
              <p className="text-[14px] text-hi">
                <b className="font-semibold">{DID[e.action]}</b>
                {e.action === "reset" && e.target_at && <span className="text-ink/65"> for {dhakaShort(e.target_at)}</span>}
              </p>
              <p className="text-[12.5px] tabular-nums text-ink/60">
                {dhakaShort(e.created_at)} · {e.admin_name ?? "An admin"} · {e.screens} {e.screens === 1 ? "screen" : "screens"}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
