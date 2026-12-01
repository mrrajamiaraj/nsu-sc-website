import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/session";

export default async function AdminIndexPage() {
  const { user } = await getAdminSession();
  redirect(user ? "/admin/dashboard" : "/admin/login");
}
