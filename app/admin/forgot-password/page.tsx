"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Turnstile } from "@/components/auth/Turnstile";
import { requestPasswordResetAction } from "./actions";

const initialState: { message?: string; error?: string } = {};

export default function ForgotPasswordPage() {
  const [state, formAction] = useFormState(requestPasswordResetAction, initialState);

  return (
    <div className="flex min-h-screen min-h-dvh items-center justify-center bg-page px-4">
      <GlassCard className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-hi">Forgot Password</h1>
        <p className="mt-1 text-sm text-ink/60">
          Enter your admin email and we&apos;ll send a password reset link.
        </p>

        <form action={formAction} className="mt-6 space-y-5">
          <FormField label="Email" htmlFor="email">
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </FormField>

          <Turnstile resetKey={state} />
          {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
          {state?.message && <p className="text-sm text-emerald-400">{state.message}</p>}

          <SubmitButton className="w-full" pendingLabel="Sending...">
            Send Reset Link
          </SubmitButton>
        </form>

        <Link href="/admin/login" className="tap-target mt-4 block text-center text-sm text-ink/60 hover:text-hi">
          Back to login
        </Link>
      </GlassCard>
    </div>
  );
}
