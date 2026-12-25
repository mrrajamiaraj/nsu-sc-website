import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { clientIp } from "@/lib/admin/lockout";
import { serviceClient } from "@/lib/supabase/admin";

/**
 * Counts a call against the visitor's address (stored only as a hash) and says whether it is
 * within the limit. The campus shares a few addresses, so limits are for scripts, not people.
 * If the count can't be kept, the call is refused: a limit that switches itself off isn't one.
 * The one exception is local development without a server key.
 */
export async function withinLimit(request: NextRequest, name: string, max: number, seconds: number): Promise<boolean> {
  const service = serviceClient();
  if (!service) return process.env.NODE_ENV !== "production";
  const key = createHash("sha256").update(`nsusc-limit:${name}:${clientIp(request.headers)}`).digest("hex");
  const { data, error } = await service.rpc("take_rate_limit", { p_key: key, p_max: max, p_seconds: seconds });
  if (error) {
    console.error(`[rate-limit] ${name}: ${error.message}`);
    return false;
  }
  return data === true;
}
