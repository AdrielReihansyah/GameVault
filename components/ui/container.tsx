import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps {
  size?: "narrow" | "default" | "wide" | "full";
  className?: string;
  children: ReactNode;
}

export function Container({ size = "default", className, children }: ContainerProps) {
  const widths = {
    narrow: "max-w-[760px]",
    default: "max-w-[1280px]",
    wide: "max-w-[1440px]",
    full: "max-w-full",
  };

  return (
    <div className={cn("mx-auto w-full px-[clamp(20px,4vw,48px)]", widths[size], className)}>
      {children}
    </div>
  );
}
