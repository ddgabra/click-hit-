import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "answer";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-xl font-medium transition-all",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcanum-accent focus-visible:ring-offset-2 focus-visible:ring-offset-arcanum-bg",
          "disabled:opacity-50 disabled:pointer-events-none",
          "active:scale-[0.98]",
          size === "sm" && "px-4 py-2 text-sm",
          size === "md" && "px-6 py-3 text-base",
          size === "lg" && "px-8 py-4 text-lg",
          variant === "primary" &&
            "bg-arcanum-accent text-arcanum-bg hover:brightness-110 shadow-lg shadow-arcanum-accent/20",
          variant === "secondary" &&
            "bg-arcanum-surface border border-arcanum-border text-arcanum-text hover:border-arcanum-accent/50",
          variant === "ghost" &&
            "text-arcanum-muted hover:text-arcanum-text hover:bg-arcanum-surface",
          variant === "danger" &&
            "bg-arcanum-danger/10 text-arcanum-danger border border-arcanum-danger/30 hover:bg-arcanum-danger/20",
          variant === "answer" &&
            "w-full bg-arcanum-surface border border-arcanum-border text-arcanum-text hover:border-arcanum-accent hover:bg-arcanum-accent/5 py-4",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
