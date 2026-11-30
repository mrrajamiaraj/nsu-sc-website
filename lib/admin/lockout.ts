import { createHash } from "node:crypto";

/**
 * The login lockout key: one per (IP address, email). Five wrong passwords lock that pair for
 * 15 minutes, so someone hammering the admin's email from their own address can't lock the
 * real admin out (security/REPORT.md, S-13). Only this hash is stored, never the address.
 */
export function lockoutKey(ip: string, email: string): string {
  return createHash("sha256").update(`nsusc-admin-login:${ip.trim()}|${email.trim().toLowerCase()}`).digest("hex");
}

/** The visitor's address as Vercel reports it. */
export function clientIp(h: { get(name: string): string | null }): string {
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
