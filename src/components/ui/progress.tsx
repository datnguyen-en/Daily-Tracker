import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0-100
  color?: string;
}

export function Progress({ value, color = "#7c6fe0", className, ...props }: ProgressProps) {
  return (
    <div
      className={cn("h-2 w-full rounded-full bg-white/5 overflow-hidden", className)}
      {...props}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
          background: color,
        }}
      />
    </div>
  );
}
