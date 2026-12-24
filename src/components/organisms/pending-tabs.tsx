import Link from "next/link";

import { PENDING_TABS, type PendingKey } from "@/lib/catalog/pending";

type PendingTabsProps = {
  active: PendingKey;
  /** Quantidade de cada aba; null quando não deu para contar. */
  counts: Record<PendingKey, number | null>;
};

/** Abas das pendências, cada uma com a quantidade de itens. */
export function PendingTabs({ active, counts }: PendingTabsProps) {
  return (
    <nav aria-label="Tipos de pendência" className="mt-6 grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
      {PENDING_TABS.map((tab) => {
        const selected = tab.key === active;
        const count = counts[tab.key];

        return (
          <Link
            key={tab.key}
            href={`/admin/pendencias?aba=${tab.key}`}
            aria-current={selected ? "page" : undefined}
            className={`rounded-xl border p-[15px_17px] shadow-card transition-colors ${
              selected ? "border-foreground bg-surface" : "border-line bg-surface hover:border-strong"
            }`}
          >
            <span className={`block text-sm ${selected ? "font-semibold" : "text-muted"}`}>{tab.label}</span>
            <span
              className={`mt-1 block text-3xl font-[650] tabular-nums tracking-[-0.045em] ${
                count === null ? "text-muted" : count > 0 ? "text-warn" : "text-success"
              }`}
            >
              {count === null ? "—" : count.toLocaleString("pt-BR")}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
