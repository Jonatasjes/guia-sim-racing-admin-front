import { Search } from "lucide-react";
import type { ComponentProps } from "react";

type SearchFieldProps = Omit<ComponentProps<"input">, "type"> & { label: string };

/** Campo de busca grande, com a lupa à esquerda. */
export function SearchField({ label, className = "", ...props }: SearchFieldProps) {
  return (
    <div
      className={`flex h-11 items-center gap-2.5 rounded-[9px] border border-strong bg-surface px-[13px] text-muted shadow-card focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-muted ${className}`}
    >
      <Search aria-hidden className="size-[18px] shrink-0" strokeWidth={1.75} />
      <input
        type="search"
        aria-label={label}
        className="h-full w-full border-0 bg-transparent text-foreground outline-none placeholder:text-muted"
        {...props}
      />
    </div>
  );
}
