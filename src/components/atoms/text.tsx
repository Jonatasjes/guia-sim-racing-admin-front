import type { ReactNode } from "react";

type TextProps = {
  size?: "xs" | "sm" | "base" | "lg";
  /** Cor mais apagada, para descrições. */
  muted?: boolean;
  className?: string;
  children: ReactNode;
};

// Mesmos nomes da escala do Tailwind.
const SIZES = { xs: "text-xs", sm: "text-sm", base: "text-base", lg: "text-lg" };

export function Text({ size = "sm", muted = false, className = "", children }: TextProps) {
  return <p className={`${SIZES[size]} ${muted ? "text-muted" : ""} ${className}`}>{children}</p>;
}
