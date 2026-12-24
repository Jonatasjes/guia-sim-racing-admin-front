import Link from "next/link";

export type BarListItem = { label: string; value: number; href?: string };

type BarListProps = {
  items: BarListItem[];
  /** Texto do valor para leitores de tela e dica ao passar o mouse, ex.: "produtos". */
  unit: string;
};

/**
 * Lista com barras horizontais proporcionais ao maior valor. Uma série só, numa cor só: o nome e
 * o número ficam escritos, a barra só mostra a proporção.
 */
export function BarList({ items, unit }: BarListProps) {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <ul className="grid gap-3">
      {items.map((item) => {
        const label = item.href ? (
          <Link href={item.href} className="truncate hover:underline">
            {item.label}
          </Link>
        ) : (
          <span className="truncate">{item.label}</span>
        );

        return (
          <li key={item.label} title={`${item.label}: ${item.value.toLocaleString("pt-BR")} ${unit}`}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              {label}
              <span className={`tabular-nums ${item.value === 0 ? "text-muted" : "font-medium"}`}>
                {item.value.toLocaleString("pt-BR")}
              </span>
            </div>
            <div aria-hidden className="mt-1.5 h-2 rounded-full bg-sub">
              {item.value > 0 && (
                <div className="h-full rounded-full bg-foreground" style={{ width: `${(item.value / max) * 100}%` }} />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
