"use client";

import { AlertTriangle, Lock } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";

// Next hides error messages in production, but keeps a digest we set ourselves
// (lib/admin/guard.ts, AdminAccessError), so a refused action still says why.
const ACCESS: Record<string, { title: string; text: string }> = {
  ADMIN_NO_ACCESS: { title: "Not part of your access", text: "Your access doesn't include this. Ask the Super Admin." },
  ADMIN_NEEDS_MFA: { title: "Authenticator code needed", text: "Enter the code from your authenticator app first, then try again." },
};

export default function AdminDashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const refused = error.digest ? ACCESS[error.digest] : undefined;
  return (
    <div className="mx-auto max-w-lg pt-16">
      <GlassCard className="text-center">
        {refused ? <Lock aria-hidden className="mx-auto h-8 w-8 text-accent" /> : <AlertTriangle aria-hidden className="mx-auto h-8 w-8 text-amber-400" />}
        <h1 className="mt-4 text-lg font-semibold text-hi">{refused?.title ?? "Something went wrong"}</h1>
        <p className="mt-2 text-sm text-ink/60">{refused?.text ?? (error.message || "An unexpected error occurred.")}</p>
        <Button variant="secondary" size="sm" className="mt-6" onClick={reset}>
          Try again
        </Button>
      </GlassCard>
    </div>
  );
}
