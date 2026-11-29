"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { ClubMark } from "@/components/layout/ClubMark";
import { cn } from "@/lib/utils";
import type { LoginState } from "@/app/admin/login/actions";

type Action = (prev: LoginState | undefined, formData: FormData) => Promise<LoginState>;
type FieldErrors = NonNullable<LoginState["fieldErrors"]>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3fcfca] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d2120]";
const input =
  "block w-full rounded-xl border bg-[#081615] px-4 py-3 text-[16px] text-[#f5f1e8] placeholder:text-[#f5f1e8]/35 transition-colors focus:border-[#3fcfca] focus:outline-none focus:ring-2 focus:ring-[#3fcfca]/30 autofill:shadow-[inset_0_0_0_1000px_#081615] autofill:[-webkit-text-fill-color:#f5f1e8] autofill:[caret-color:#f5f1e8]";

function SubmitButton({ coolingDown }: { coolingDown: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || coolingDown}
      aria-disabled={pending || coolingDown}
      className={cn(
        "flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#3fcfca] px-5 text-[15px] font-semibold text-[#002e2c] transition hover:bg-[#6fe0dc] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60",
        focusRing,
      )}
    >
      {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
      {pending ? "Logging in…" : "Log in"}
    </button>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[13px] text-[#ff9b8f]">
      {message}
    </p>
  );
}

export function AdminLogin({ action, logoUrl, next, notice }: { action: Action; logoUrl: string | null; next: string | null; notice?: string }) {
  const [state, formAction] = useFormState(action, {});
  const [showPassword, setShowPassword] = useState(false);
  const [local, setLocal] = useState<FieldErrors>({});
  const [cooldown, setCooldown] = useState(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // A fresh server answer replaces the browser's own checks.
  useEffect(() => {
    setLocal({});
    if (state.fieldErrors?.password) passwordRef.current?.select();
    if (!state.retryAfter) return;
    setCooldown(state.retryAfter);
    const timer = setInterval(() => setCooldown((s) => (s <= 1 ? (clearInterval(timer), 0) : s - 1)), 1000);
    return () => clearInterval(timer);
  }, [state]);

  const errors: FieldErrors = { ...state.fieldErrors, ...local };
  const shown = (key: keyof FieldErrors) => (key in local ? local[key] : state.fieldErrors?.[key]);

  const validate = (event: FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const found: FieldErrors = {};
    if (!email) found.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(email)) found.email = "Enter a valid email address.";
    if (!password) found.password = "Enter your password.";
    if (found.email || found.password) {
      event.preventDefault();
      setLocal(found);
      (found.email ? emailRef : passwordRef).current?.focus();
    }
  };

  const clear = (key: keyof FieldErrors) => errors[key] && setLocal((e) => ({ ...e, [key]: undefined }));
  const cooling = cooldown > 0;

  return (
    <main className="relative flex min-h-screen min-h-dvh items-center justify-center overflow-hidden bg-[#0b2524] px-4 py-12 text-[#f5f1e8] [font-family:var(--font-home),system-ui,sans-serif]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(63,207,202,0.16),transparent_70%)]" />

      <section aria-labelledby="login-title" className="relative w-full max-w-[400px] rounded-2xl border border-white/10 bg-[#0d2120]/90 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Link href="/" aria-label="NSU Games & Sports Club home" className={cn("rounded-full", focusRing)}>
            <span className="flex scale-125">
              <ClubMark logoUrl={logoUrl} />
            </span>
          </Link>
          <h1 id="login-title" className="mt-5 text-[40px] uppercase leading-none tracking-[0.02em] text-[#f5f1e8] [font-family:var(--font-anton),Impact,sans-serif]">
            Admin login
          </h1>
          <p className="mt-2 text-[14px] text-[#f5f1e8]/60">NSU Games &amp; Sports Club</p>
        </div>

        {notice && <p className="mt-6 rounded-xl border border-[#3fcfca]/25 bg-[#3fcfca]/[0.07] px-4 py-3 text-[14px] text-[#f5f1e8]/85">{notice}</p>}

        <form action={formAction} onSubmit={validate} noValidate className="mt-6 space-y-4">
          {next && <input type="hidden" name="next" value={next} />}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold text-[#f5f1e8]/80">
              Email
            </label>
            <input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              aria-invalid={Boolean(shown("email"))}
              aria-describedby={shown("email") ? "email-error" : undefined}
              onInput={() => clear("email")}
              className={cn(input, shown("email") ? "border-[#ff9b8f]/70" : "border-white/15")}
            />
            <FieldError id="email-error" message={shown("email")} />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-[13px] font-semibold text-[#f5f1e8]/80">
              Password
            </label>
            <div className="relative">
              <input
                ref={passwordRef}
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                aria-invalid={Boolean(shown("password"))}
                aria-describedby={shown("password") ? "password-error" : undefined}
                onInput={() => clear("password")}
                className={cn(input, "pr-12", shown("password") ? "border-[#ff9b8f]/70" : "border-white/15")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className={cn("absolute inset-y-0 right-1 my-auto flex h-10 w-10 items-center justify-center rounded-lg text-[#f5f1e8]/60 hover:text-[#f5f1e8]", focusRing)}
              >
                {showPassword ? <EyeOff aria-hidden className="h-[18px] w-[18px]" /> : <Eye aria-hidden className="h-[18px] w-[18px]" />}
              </button>
            </div>
            <FieldError id="password-error" message={shown("password")} />
          </div>

          {state.error && (
            <p role="alert" className="rounded-xl border border-[#ff9b8f]/30 bg-[#ff9b8f]/[0.08] px-4 py-3 text-[14px] text-[#ffc2ba]">
              {cooling
                ? state.error.replace(/in \d+ minutes?\./, `in ${Math.floor(cooldown / 60)}:${String(cooldown % 60).padStart(2, "0")}.`)
                : state.retryAfter
                  ? "You can try again now."
                  : state.error}
            </p>
          )}
          {/* Announces a wrong password to screen readers too (it shows under the field). */}
          <p className="sr-only" aria-live="polite">
            {state.fieldErrors?.password ?? ""}
          </p>

          <SubmitButton coolingDown={cooling} />
        </form>

        <div className="mt-5 flex items-center justify-between gap-3 text-[14px]">
          <Link href="/" className={cn("tap-target rounded text-[#f5f1e8]/55 hover:text-[#f5f1e8]", focusRing)}>
            ← Back to site
          </Link>
          <Link href="/admin/forgot-password" className={cn("tap-target rounded text-[#3fcfca] underline-offset-4 hover:underline", focusRing)}>
            Forgot password?
          </Link>
        </div>
      </section>
    </main>
  );
}
