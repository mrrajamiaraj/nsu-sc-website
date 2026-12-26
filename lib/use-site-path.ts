import { usePathname } from "next/navigation";

/**
 * usePathname, except that Home is always "/". When Vercel refreshes Home in the background it
 * renders it under the name "/index". Without this, that copy reaches visitors with an inner
 * page's menu and background, and doesn't match what their browser then draws.
 */
export function useSitePath(): string {
  const path = usePathname();
  return path === "/index" ? "/" : path;
}
