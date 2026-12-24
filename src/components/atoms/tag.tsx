import type { ReactNode } from "react";

/** Etiqueta de categoria (tipo, status...). */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block whitespace-nowrap rounded-[5px] border border-line bg-sub px-1.5 py-0.5 text-[11px] text-muted">
      {children}
    </span>
  );
}
