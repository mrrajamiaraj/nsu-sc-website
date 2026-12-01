import { forwardRef, type SelectHTMLAttributes } from "react";
import { FIELD } from "@/components/admin/ui/field";
import { cn } from "@/lib/utils";
import st from "@/components/admin/ui/backstage.module.css";

// Native select (keyboard and screen readers just work) with the field style and a drawn chevron.
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      FIELD,
      "h-11 appearance-none pr-10",
      st.select,
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
