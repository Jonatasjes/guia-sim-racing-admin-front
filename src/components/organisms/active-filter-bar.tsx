"use client";

import { FilterChip } from "@/components/molecules";
import { CATALOG_STATUS_LABELS, PLATFORM_LABELS, PRODUCT_TYPE_LABELS, TARGET_LEVEL_LABELS, VISIBILITY_LABELS } from "@/lib/products/labels";
import { useProductFilters } from "@/lib/products/use-product-filters";
import type { ProductFilters } from "@/types/product";

type Chip = { id: string; label: string; remove: Partial<ProductFilters> };
type ListKey = "productTypes" | "brands" | "platforms" | "targetLevels" | "statuses" | "visibility";

const LIST_CHIPS: { key: ListKey; title: string; labels?: Record<string, string> }[] = [
  { key: "productTypes", title: "Tipo", labels: PRODUCT_TYPE_LABELS },
  { key: "brands", title: "Marca" },
  { key: "platforms", title: "Plataforma", labels: PLATFORM_LABELS },
  { key: "targetLevels", title: "Nível", labels: TARGET_LEVEL_LABELS },
  { key: "statuses", title: "Status", labels: CATALOG_STATUS_LABELS },
  { key: "visibility", title: "No site", labels: VISIBILITY_LABELS },
];

const RANGE_CHIPS: { key: keyof ProductFilters; title: string }[] = [
  { key: "minTorque", title: "Torque mín." },
  { key: "maxTorque", title: "Torque máx." },
  { key: "minLoadCell", title: "Carga mín." },
  { key: "maxLoadCell", title: "Carga máx." },
];

/** Filtros aplicados, cada um removível, e o atalho para limpar tudo. */
export function ActiveFilterBar() {
  const { filters, setFilters, clearFilters } = useProductFilters();
  const chips: Chip[] = [];

  for (const { key, title, labels } of LIST_CHIPS) {
    const values = filters[key] as string[];
    for (const value of values) {
      chips.push({
        id: `${key}-${value}`,
        label: `${title}: ${labels?.[value] ?? value}`,
        remove: { [key]: values.filter((item) => item !== value) },
      });
    }
  }

  for (const { key, title } of RANGE_CHIPS) {
    if (filters[key]) chips.push({ id: key, label: `${title} ${filters[key]}`, remove: { [key]: "" } });
  }

  return (
    <div className="mb-3 flex min-h-[27px] flex-wrap items-center gap-[7px]">
      {chips.length === 0 ? (
        <span className="text-xs text-muted">Todos os produtos</span>
      ) : (
        <>
          {chips.map((chip) => (
            <FilterChip key={chip.id} label={chip.label} onRemove={() => setFilters(chip.remove)} />
          ))}
          <button type="button" onClick={clearFilters} className="p-1 text-xs text-muted underline underline-offset-[3px] hover:text-foreground">
            Limpar filtros
          </button>
        </>
      )}
    </div>
  );
}
