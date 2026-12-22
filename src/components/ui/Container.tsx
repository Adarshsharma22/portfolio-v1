import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ContainerSize = "narrow" | "default" | "editorial" | "wide" | "fluid";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: ContainerSize;
}

const sizeClasses: Record<ContainerSize, string> = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  editorial: "max-w-[1280px]",
  wide: "max-w-[1440px]",
  fluid: "max-w-none",
};

export function Container({
  size = "editorial",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 sm:px-8 lg:px-12",
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
