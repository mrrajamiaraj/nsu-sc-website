/**
 * Checks a Cloudflare Turnstile token on the server (forms that don't go through Supabase Auth,
 * whose own CAPTCHA check covers the login). Needs TURNSTILE_SECRET_KEY: the same secret that
 * is set in Supabase's CAPTCHA settings. Without it, production refuses (so the form can't be
 * scripted) and development lets the request through.
 */
export async function verifyTurnstile(token: unknown, ip?: string): Promise<"ok" | "failed" | "unavailable"> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error("[turnstile] TURNSTILE_SECRET_KEY is not set: refusing.");
      return "unavailable";
    }
    return "ok";
  }
  if (typeof token !== "string" || !token || token.length > 2048) return "failed";
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, signal: AbortSignal.timeout(8_000) });
    const data = (await res.json()) as { success?: boolean };
    return data.success ? "ok" : "failed";
  } catch {
    return "unavailable";
  }
}
