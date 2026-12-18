import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  pad?: "sm" | "default" | "lg";
  className?: string;
  children: ReactNode;
}

export function Section({ pad = "default", className, children }: SectionProps) {
  const pads = {
    sm: "py-[clamp(36px,5vh,64px)]",
    default: "py-[clamp(52px,8vh,96px)]",
    lg: "py-[clamp(68px,11vh,128px)]",
  };

  return <section className={cn(pads[pad], className)}>{children}</section>;
}
