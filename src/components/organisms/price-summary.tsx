import { CalendarClock, CircleAlert, Clock, Store, Tag as PriceTag } from "lucide-react";

import { StatTile } from "@/components/molecules";
import { formatDateTime, formatDaysAgo } from "@/lib/prices/format";
import { OUTDATED_AFTER_DAYS } from "@/lib/prices/labels";
import type { PriceSummary as Summary } from "@/types/price";

/** Cartões do topo da visão geral de preços. */
export function PriceSummary({ summary }: { summary: Summary }) {
  return (
    <div className="mt-[27px] grid grid-cols-5 gap-3 max-lg:grid-cols-3 max-sm:grid-cols-2">
      <StatTile
        label="Com preço"
        value={summary.productsWithPrice}
        icon={<PriceTag aria-hidden strokeWidth={1.75} />}
        href="/admin/precos?situacao=com-preco"
        hint="Produtos com melhor preço"
      />
      <StatTile
        label="Sem anúncio"
        value={summary.productsWithoutListings}
        icon={<Store aria-hidden strokeWidth={1.75} />}
        hint="Produtos fora de todas as lojas"
      />
      <StatTile
        label="Desatualizados"
        value={summary.outdatedListings}
        icon={<Clock aria-hidden strokeWidth={1.75} />}
        tone={summary.outdatedListings > 0 ? "warn" : "default"}
        href="/admin/precos?situacao=desatualizados"
        hint={`Anúncios há mais de ${OUTDATED_AFTER_DAYS} dias ou com erro`}
      />
      <StatTile
        label="Suspeitos"
        value={summary.suspiciousListings}
        icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
        tone={summary.suspiciousListings > 0 ? "warn" : "default"}
        href="/admin/precos?situacao=suspeitos"
        hint="Anúncios com preço a conferir"
      />
      <StatTile
        label="Última coleta"
        value={summary.lastCollectedAt ? formatDaysAgo(summary.lastCollectedAt) : "—"}
        icon={<CalendarClock aria-hidden strokeWidth={1.75} />}
        hint={summary.lastCollectedAt ? formatDateTime(summary.lastCollectedAt) : "Nenhum preço lançado ainda"}
      />
    </div>
  );
}
