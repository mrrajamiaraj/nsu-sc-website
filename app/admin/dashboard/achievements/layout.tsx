import type { ReactNode } from "react";
import { SectionGate } from "@/components/admin/access/SectionGate";

export default function Layout({ children }: { children: ReactNode }) {
  return <SectionGate section="achievements">{children}</SectionGate>;
}
