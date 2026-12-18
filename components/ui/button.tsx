import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "bg-ink text-canvas hover:bg-ink/90 active:scale-[0.985] font-medium border border-transparent",
    secondary:
      "bg-surface text-ink border border-line-strong hover:bg-elevated active:scale-[0.985]",
    ghost:
      "bg-transparent text-ink-secondary hover:text-ink hover:bg-surface border border-transparent",
    danger:
      "bg-danger/15 text-danger border border-danger/30 hover:bg-danger hover:text-ink",
  };

  const sizes = {
    sm: "h-8 px-3 text-xs rounded-md gap-1.5",
    md: "h-10 px-4 text-sm rounded-lg gap-2",
    lg: "h-11 px-5 text-sm rounded-lg gap-2",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center transition-[background-color,color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
