import type { ReactNode } from "react";

/** Etiqueta pequena em fonte mono, para nomes técnicos (abas, SKUs, colunas). */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-[5px] border border-line bg-sub px-1.5 py-0.5 font-mono text-[11px] leading-[1.6] text-muted">
      {children}
    </span>
  );
}
