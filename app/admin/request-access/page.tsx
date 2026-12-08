import type { Metadata } from "next";
import { FloodlightPage } from "@/components/auth/floodlight/Scenery";
import { RequestAccessForm } from "@/components/auth/floodlight/RequestAccessForm";
import { getSiteContent } from "@/lib/data/site-content";
import { getActivePanel, getPanelMembers } from "@/lib/data/members";
import { requestAccess } from "./actions";

export const metadata: Metadata = { title: "Request admin access" };

// Anyone with an NSU email can ask; the Super Admin decides what (if anything) they get.
export default async function RequestAccessPage() {
  const [logoUrl, panel] = await Promise.all([getSiteContent("site_logo"), getActivePanel()]);
  const members = panel ? await getPanelMembers(panel.id) : [];
  return (
    <FloodlightPage
      wide
      title="Request access"
      subline="For club members who help run the website. The Super Admin reads every request and chooses which sections you get."
      logoUrl={logoUrl}
    >
      <RequestAccessForm action={requestAccess} members={members.map((m) => ({ id: m.id, name: m.name, designation: m.designation }))} />
    </FloodlightPage>
  );
}
