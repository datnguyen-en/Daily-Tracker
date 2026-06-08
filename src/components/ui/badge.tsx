import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "work" | "personal" | "gym" | "study" | "other" | "default";

const variantStyles: Record<BadgeVariant, string> = {
  work:     "bg-[#60a5fa]/10 text-[#60a5fa] border-[#60a5fa]/20",
  personal: "bg-[#7c6fe0]/10 text-[#7c6fe0] border-[#7c6fe0]/20",
  gym:      "bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20",
  study:    "bg-[#fb923c]/10 text-[#fb923c] border-[#fb923c]/20",
  other:    "bg-white/5 text-[#888] border-white/10",
  default:  "bg-white/5 text-[#888] border-white/10",
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}
