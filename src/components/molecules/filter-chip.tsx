import { X } from "lucide-react";

/** Filtro ativo; clicar remove. */
export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remover filtro ${label}`}
      className="flex items-center gap-[5px] rounded-md border border-line bg-surface px-[7px] py-1 text-xs hover:bg-sub focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-muted"
    >
      {label}
      <X aria-hidden className="size-[13px]" strokeWidth={1.75} />
    </button>
  );
}
