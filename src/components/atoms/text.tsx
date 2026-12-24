import type { ReactNode } from "react";

type TextProps = {
  size?: "xs" | "sm" | "base" | "lg";
  /** Cor mais apagada, para descrições. */
  muted?: boolean;
  className?: string;
  children: ReactNode;
};

const SIZES = { xs: "text-xs", sm: "text-[13px]", base: "text-sm", lg: "text-[15px] leading-relaxed" };

export function Text({ size = "base", muted = false, className = "", children }: TextProps) {
  return <p className={`${SIZES[size]} ${muted ? "text-muted" : ""} ${className}`}>{children}</p>;
}
