"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import { AdminButton, Card, buttonClass } from "@/components/admin/ui/Backstage";
import type { Screens } from "@/lib/launch/control";
import { cn } from "@/lib/utils";

/** Opening the projector's page, the code that puts a phone on the countdown, and rehearsals. */
export function StageCard({ screens, origin, canRehearse, onRehearse, number }: { screens: Screens | null; origin: string; canRehearse: boolean; onRehearse: () => Promise<string | null>; number: string }) {
  const [svg, setSvg] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const link = `${origin}/launch`;
  useEffect(() => {
    let gone = false;
    void import("qrcode")
      .then((QR) => QR.toString(link, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: "#0b2524", light: "#f5f1e8" } }))
      .then((markup) => !gone && setSvg(markup))
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [link]);
  const ready = screens?.rehearsal ?? 0;

  return (
    <Card number={number} label="Stage" title="Projector and phones">
      <div className="flex flex-wrap gap-6">
        <div className="min-w-[220px] flex-1 space-y-5">
          <div>
            <a href="/launch?stage=1" target="_blank" rel="noopener" className={buttonClass("primary")}>
              <ExternalLink aria-hidden className="h-4 w-4" /> Open stage screen
            </a>
            <p className="mt-2 text-[13px] leading-snug text-ink/60">Open it on the projector computer, click once for sound, then press F for full screen.</p>
            <p className="mt-2 flex items-center gap-2 text-[13px] font-medium text-hi">
              <i aria-hidden className={cn("h-2 w-2 rounded-full", screens?.stage_linked ? "bg-[#3fcfca]" : "bg-ink/30")} />
              {!screens?.stage ? "No stage screen open" : `${screens.stage} open, ${screens.stage_linked === screens.stage ? "linked" : `${screens.stage_linked} linked`}`}
            </p>
          </div>
          <div className="border-t border-hi/10 pt-5">
            <div className="flex flex-wrap gap-2">
            <a href="/launch?stage=1&rehearsal=1" target="_blank" rel="noopener" className={buttonClass("secondary", "sm")}>
              <ExternalLink aria-hidden className="h-4 w-4" /> Open rehearsal screen
            </a>
            <AdminButton
              variant="secondary"
              size="sm"
              icon={Play}
              disabled={!canRehearse || busy || ready === 0}
              onClick={async () => {
                setBusy(true);
                setSaid(null);
                const error = await onRehearse().catch(() => "Couldn't start it. Check your connection.");
                setBusy(false);
                setSaid(error ?? "Playing now on the rehearsal screens.");
              }}
            >
              Rehearse on stage screens
            </AdminButton>
            </div>
            <p className="mt-2 text-[13px] leading-snug text-ink/60">
              {ready ? `${ready} rehearsal ${ready === 1 ? "screen" : "screens"} open.` : "Open the rehearsal screen first."} Visitors and the normal stage screen never play a rehearsal.
            </p>
            <p role="status" className="mt-1 min-h-[18px] text-[13px] text-accent">
              {said}
            </p>
          </div>
        </div>
        <figure className="w-[148px]">
          <span className="block aspect-square overflow-hidden rounded-[10px] bg-[#f5f1e8] [&_svg]:h-full [&_svg]:w-full" role="img" aria-label={`QR code for ${link}`} dangerouslySetInnerHTML={{ __html: svg }} />
          <figcaption className="mt-2 text-[12px] leading-snug text-ink/60">Scan to open the countdown on a phone.</figcaption>
        </figure>
      </div>
    </Card>
  );
}
