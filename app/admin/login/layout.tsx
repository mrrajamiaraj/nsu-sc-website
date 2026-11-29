import type { Metadata } from "next";
import type { ReactNode } from "react";
import { anton } from "@/components/achievements/report/fonts";

// The heading is Anton, the club's display lettering (also on the achievement report).
export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({ children }: { children: ReactNode }) {
  return <div className={anton.variable}>{children}</div>;
}
