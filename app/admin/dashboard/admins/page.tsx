import { redirect } from "next/navigation";

// The admin list moved to Admin team (requests, admins and invites).
export default function AdminsPage() {
  redirect("/admin/dashboard/team?tab=admins");
}
