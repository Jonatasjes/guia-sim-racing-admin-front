/** Número de item em lista (01, 02...). */
export function NumberBadge({ value }: { value: number }) {
  return (
    <span
      aria-hidden
      className="size-[23px] shrink-0 rounded-[5px] border border-line bg-sub text-center font-mono text-[11px] leading-[22px] text-muted"
    >
      {String(value).padStart(2, "0")}
    </span>
  );
}
