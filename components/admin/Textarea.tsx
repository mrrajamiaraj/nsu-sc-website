import { forwardRef, type TextareaHTMLAttributes } from "react";
import { FIELD } from "@/components/admin/ui/field";
import { cn } from "@/lib/utils";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(FIELD, "min-h-[110px] py-3 leading-relaxed", className)} {...props} />
));
Textarea.displayName = "Textarea";
