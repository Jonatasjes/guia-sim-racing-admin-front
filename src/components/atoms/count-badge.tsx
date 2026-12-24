import type { ReactNode } from "react";

/** Contador ao lado de um título (ex.: "142 produtos"). */
export function CountBadge({ children }: { children: ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-md border border-line bg-surface px-[9px] py-[5px] font-mono text-xs text-muted">
      {children}
    </span>
  );
}
