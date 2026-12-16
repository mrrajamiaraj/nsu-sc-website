import { FloodlightLogin } from "@/components/auth/floodlight/FloodlightLogin";
import { getSiteContent } from "@/lib/data/site-content";
import { safeNext } from "@/lib/admin/access";
import { loginAction } from "./actions";

const NOTICES: Record<string, string> = {
  timeout: "You were logged out after 60 minutes of inactivity.",
  "reset-failed": "That reset link has expired or was already used. Ask for a new one.",
};

// Signed-in visitors never get here: middleware sends them straight to /admin.
export default async function AdminLoginPage(props: { searchParams: Promise<{ next?: string; reason?: string }> }) {
  const searchParams = await props.searchParams;
  const logoUrl = await getSiteContent("site_logo");
  return (
    <FloodlightLogin
      action={loginAction}
      logoUrl={logoUrl}
      next={safeNext(searchParams.next)}
      notice={searchParams.reason ? NOTICES[searchParams.reason] : undefined}
    />
  );
}
