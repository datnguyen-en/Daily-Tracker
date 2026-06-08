import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "outline" | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c6fe0] disabled:pointer-events-none disabled:opacity-40 cursor-pointer",
          {
            "bg-[#7c6fe0] text-white hover:bg-[#6b5fd0] active:scale-95":
              variant === "default",
            "bg-transparent hover:bg-white/5 text-[#e8e8e8]":
              variant === "ghost",
            "border border-[#2a2a2a] bg-transparent hover:bg-white/5 text-[#e8e8e8]":
              variant === "outline",
            "bg-[#f87171]/10 text-[#f87171] hover:bg-[#f87171]/20":
              variant === "destructive",
          },
          {
            "h-7 px-2 text-xs": size === "sm",
            "h-9 px-4 text-sm": size === "md",
            "h-11 px-6 text-base": size === "lg",
            "h-8 w-8": size === "icon",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
