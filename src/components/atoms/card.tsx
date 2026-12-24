import type { ComponentProps } from "react";

/** Caixa branca com borda fina, base dos blocos das telas. */
export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-line bg-surface shadow-card ${className}`}
      {...props}
    />
  );
}
