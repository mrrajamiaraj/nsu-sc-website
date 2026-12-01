import { forwardRef, type InputHTMLAttributes } from "react";
import { FIELD } from "@/components/admin/ui/field";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(FIELD, "h-11", className)} {...props} />
));
Input.displayName = "Input";
