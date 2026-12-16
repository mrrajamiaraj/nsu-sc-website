"use client";

import { useState } from "react";
import { Check, Loader2, Minus, RefreshCw, TriangleAlert } from "lucide-react";
import { AdminButton, Card } from "@/components/admin/ui/Backstage";
import type { LaunchMode } from "@/lib/launch/state";
import type { LaunchStatus } from "@/lib/launch/control";
import { dhakaTime } from "./words";

type Result = "pass" | "fail" | "skip" | "wait";
interface Line {
  name: string;
  result: Result;
  says: string;
  fix?: string;
  action?: { label: string; run: () => void };
}
interface Pages {
  done: number;
  total: number;
  bad: string[];
  cold: string[];
  blocked: number;
  home: number | null;
}

const AT_ONCE = 4;
const WARM = /^(HIT|STALE|PRERENDER|REVALIDATED)$/i;

/** One public page, as this browser gets it: its status, whether it came from the cache, how long. */
async function visit(path: string) {
  const start = performance.now();
  try {
    const res = await fetch(path, { cache: "no-store", credentials: "same-origin" });
    await res.text();
    return {
      ok: res.ok,
      blocked: res.headers.get("x-launch-gate") === "countdown",
      warm: WARM.test(res.headers.get("x-vercel-cache") ?? res.headers.get("x-nextjs-cache") ?? ""),
      ms: performance.now() - start,
    };
  } catch {
    return { ok: false, blocked: false, warm: false, ms: 0 };
  }
}

const list = (paths: string[]) => `${paths.slice(0, 3).join(", ")}${paths.length > 3 ? ` and ${paths.length - 3} more` : ""}`;

/**
 * The checks to run before the AGM. The pages are opened from this browser, on purpose: that
 * warms the same copies the hall's phones will be given, and counts as ordinary visits.
 */
export function Preflight({
  mode,
  linked,
  synced,
  status,
  routes,
  now,
  clock,
  onPreview,
  onSync,
  number,
}: {
  mode: LaunchMode;
  linked: boolean;
  synced: boolean;
  status: LaunchStatus | null;
  routes: string[];
  now: number;
  /** The database clock, for the "Clock" line. */
  clock: () => number;
  onPreview: () => Promise<string | null>;
  onSync: () => void;
  number: string;
}) {
  const [pages, setPages] = useState<Pages | null>(null);
  const [running, setRunning] = useState(false);
  const [preview, setPreview] = useState<{ ok: boolean; says: string } | null>(null);
  const [computerGap, setComputerGap] = useState<number | null>(null);

  const run = async () => {
    setRunning(true);
    setPreview(null);
    setComputerGap(Math.round(Date.now() - clock()));
    if (mode !== "live" && !status?.gateOff) {
      const error = await onPreview().catch(() => "Couldn't reach the server.");
      if (error !== null) {
        setPreview({ ok: false, says: error });
        setPages(null);
        setRunning(false);
        return;
      }
      const res = await fetch("/", { cache: "no-store" }).catch(() => null);
      const through = res?.headers.get("x-launch-gate") === "preview";
      setPreview({ ok: through, says: through ? "This browser sees the real site, everyone else the countdown." : "The preview pass was set, but the site still shows the countdown here." });
    }
    const tally: Pages = { done: 0, total: routes.length, bad: [], cold: [], blocked: 0, home: null };
    setPages({ ...tally });
    const queue = [...routes];
    const worker = async () => {
      for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
        let seen = await visit(path);
        // The first visit may build the page; the second shows whether it was kept.
        if (seen.ok && !seen.blocked && !seen.warm) seen = await visit(path);
        if (seen.blocked) tally.blocked++;
        else if (!seen.ok) tally.bad.push(path);
        else if (!seen.warm) tally.cold.push(path);
        tally.done++;
        setPages({ ...tally });
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
    const home = await visit("/");
    tally.home = home.ok && !home.blocked ? Math.round(home.ms) : null;
    setPages({ ...tally });
    setRunning(false);
  };

  const finished = pages !== null && !running;
  const gateName = "Countdown can show";
  const lines: Line[] = [];

  lines.push(
    !status
      ? { name: gateName, result: "wait", says: "Checking…" }
      : status.gateOff
        ? { name: gateName, result: "fail", says: "The emergency switch is on: visitors always see the normal site.", fix: "Remove LAUNCH_GATE_DISABLED on Vercel and redeploy." }
        : { name: gateName, result: "pass", says: "The emergency switch is off." },
  );
  lines.push(
    linked
      ? { name: "Live connection", result: "pass", says: "Screens hear about GO LIVE the moment you press it." }
      : {
          name: "Live connection",
          result: "fail",
          says: "Down. Screens ask every 5 seconds instead, so they may start a little late.",
          fix: "Check this computer's internet. If it stays down, look at Realtime in Supabase.",
        },
  );
  lines.push({
    name: "Gate's fast copy",
    ...(!status
      ? { result: "wait" as const, says: "Checking…" }
      : {
          synced: { result: "pass" as const, says: "Edge Config matches the database." },
          off: { result: "skip" as const, says: "Not used: the site asks the database, which is fine." },
          behind: { result: "fail" as const, says: "Edge Config is out of step with the database.", action: { label: "Sync now", run: onSync } },
          error: { result: "fail" as const, says: "Edge Config can't be read, or isn't fully set up.", fix: "Set EDGE_CONFIG, EDGE_CONFIG_ID and VERCEL_API_TOKEN on Vercel, or remove all three." },
        }[status.mirror]),
  });
  const pagesName = "Public pages ready";
  if (!pages) lines.push({ name: pagesName, result: "wait", says: `Run the checks to open all ${routes.length} pages.` });
  else if (!finished) lines.push({ name: pagesName, result: "wait", says: `Opened ${pages.done} of ${pages.total}…` });
  else if (pages.blocked) lines.push({ name: pagesName, result: "fail", says: `${pages.blocked} answered with the countdown, so they weren't checked.`, fix: "Run the checks again." });
  else if (pages.bad.length) lines.push({ name: pagesName, result: "fail", says: `${pages.bad.length} of ${pages.total} didn't open: ${list(pages.bad)}`, fix: "Open the page in a preview, and read the error on Vercel." });
  else lines.push({ name: pagesName, result: "pass", says: `All ${pages.total} open. ${pages.cold.length ? `${pages.cold.length} are built per visit: ${list(pages.cold)}` : "All are kept ready."}` });

  if (pages?.home == null) lines.push({ name: "Home page fast", result: "wait", says: "Run the checks." });
  else {
    const fast = pages.home < 1000;
    lines.push({ name: "Home page fast", result: fast ? "pass" : "fail", says: `Arrives in ${(pages.home / 1000).toFixed(2)} s on this connection.`, fix: fast ? undefined : "Run the checks again: the second run should be quick. Then try another network." });
  }

  const stageName = "Stage screen";
  if (!status) lines.push({ name: stageName, result: "wait", says: "Checking…" });
  else if (!status.counting) lines.push({ name: stageName, result: "fail", says: "Screens can't be counted: the server key is missing.", fix: "Add SUPABASE_SERVICE_ROLE_KEY on Vercel." });
  else if (status.screens?.stage_linked) lines.push({ name: stageName, result: "pass", says: "Open and linked." });
  else lines.push({ name: stageName, result: "fail", says: status.screens?.stage ? "Open, but its live connection is down." : "Not open yet.", fix: "Open the stage screen on the projector computer." });

  const previewName = "Admin preview";
  if (preview) lines.push({ name: previewName, result: preview.ok ? "pass" : "fail", says: preview.says });
  else if (status && !status.previewReady) lines.push({ name: previewName, result: "fail", says: "PREVIEW_SECRET isn't set.", fix: "Add PREVIEW_SECRET (32 or more random characters) on Vercel and redeploy." });
  else if (status && mode === "live") lines.push({ name: previewName, result: "skip", says: "The site is live, so there's nothing to preview." });
  else lines.push({ name: previewName, result: "wait", says: "Run the checks." });

  const off = computerGap !== null && Math.abs(computerGap) >= 1000 ? ` This computer is ${Math.round(Math.abs(computerGap) / 1000)} s ${computerGap > 0 ? "fast" : "slow"}, which is corrected for.` : " Compare it with your phone.";
  const clockOk = Math.abs(status?.clockGap ?? 0) < 3000;
  lines.push({
    name: "Clock",
    result: !synced || !status ? "wait" : clockOk ? "pass" : "fail",
    says: `${dhakaTime(now, true)} in Dhaka.${off}`,
    fix: synced && !clockOk ? "The web server and the database disagree on the time. Reload, and tell the developer if it stays." : undefined,
  });

  const failed = lines.filter((l) => l.result === "fail").length;
  return (
    <Card
      number={number}
      label="Pre-flight"
      title={failed ? `${failed} to look at` : "Before you go"}
      actions={
        <AdminButton size="sm" variant="secondary" icon={running ? Loader2 : RefreshCw} disabled={running || !status} onClick={() => void run()} className={running ? "[&_svg]:animate-spin" : undefined}>
          {running ? "Checking…" : pages ? "Run again" : "Run checks"}
        </AdminButton>
      }
    >
      <ul className="divide-y divide-hi/[0.07]">
        {lines.map((l) => (
          <li key={l.name} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <Mark result={l.result} />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-hi">{l.name}</p>
              <p className="mt-0.5 break-words text-[13px] leading-snug text-ink/65">{l.says}</p>
              {l.fix && <p className="mt-1 text-[13px] leading-snug text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]">{l.fix}</p>}
            </div>
            {l.action && (
              <AdminButton size="sm" variant="secondary" onClick={l.action.run}>
                {l.action.label}
              </AdminButton>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

const MARKS = {
  pass: { Icon: Check, tone: "bg-[#3fcfca] text-[#002e2c]", word: "Pass" },
  fail: { Icon: TriangleAlert, tone: "bg-[#F87171]/15 text-[#F87171] [[data-theme=light]_&]:text-[#B91C1C]", word: "Needs attention" },
  skip: { Icon: Minus, tone: "bg-hi/10 text-ink/70", word: "Not needed" },
  wait: { Icon: Minus, tone: "border border-dashed border-hi/25 text-transparent", word: "Not checked yet" },
};

function Mark({ result }: { result: Result }) {
  const { Icon, tone, word } = MARKS[result];
  return (
    <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${tone}`}>
      <Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
      <span className="sr-only">{word}: </span>
    </span>
  );
}
