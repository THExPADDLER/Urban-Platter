import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn("h-11 w-full rounded-lg border border-white/10 bg-black/35 px-4 text-sm text-cream outline-none transition placeholder:text-cream/40 focus:border-gold/70 focus:ring-2 focus:ring-gold/20", className)}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn("min-h-24 w-full rounded-lg border border-white/10 bg-black/35 px-4 py-3 text-sm text-cream outline-none transition placeholder:text-cream/40 focus:border-gold/70 focus:ring-2 focus:ring-gold/20", className)}
      {...props}
    />
  );
}
