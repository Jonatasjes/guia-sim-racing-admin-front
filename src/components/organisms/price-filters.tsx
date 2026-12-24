"use client";

import { Select } from "@/components/atoms";
import { SearchField } from "@/components/molecules";
import { useDebouncedField } from "@/lib/hooks/use-debounced-field";
import { PRICE_SITUATION_LABELS } from "@/lib/prices/labels";
import { usePriceFilters } from "@/lib/prices/use-price-filters";
import { PRODUCT_TYPE_LABELS, toOptions } from "@/lib/products/labels";
import type { PriceSituation } from "@/types/price";
import type { ProductType } from "@/types/product";

/** Busca, situação, tipo e loja da visão geral de preços. */
export function PriceFilters({ sellers }: { sellers: { id: string; name: string }[] }) {
  const { filters, setFilters } = usePriceFilters();
  const [search, setSearch] = useDebouncedField(filters.search, (value) => setFilters({ search: value }));

  const chip = (value: PriceSituation | null, label: string) => {
    const active = filters.situation === value;
    return (
      <button
        key={value ?? "all"}
        type="button"
        aria-pressed={active}
        onClick={() => setFilters({ situation: value })}
        className={`rounded-[7px] border px-2.5 py-1.5 text-sm ${
          active ? "border-foreground bg-foreground font-semibold text-background" : "border-line bg-surface text-muted hover:text-foreground"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="mt-[18px] grid gap-3">
      <SearchField
        label="Buscar produto"
        placeholder="Buscar por nome, marca, modelo ou SKU"
        maxLength={100}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div className="flex flex-wrap items-center gap-[7px]">
        <div role="group" aria-label="Filtrar por situação" className="flex flex-wrap gap-[7px]">
          {chip(null, "Todos")}
          {toOptions(PRICE_SITUATION_LABELS).map((option) => chip(option.value, option.label))}
        </div>
        <div className="ml-auto flex flex-wrap gap-[7px] max-md:ml-0">
          <Select
            aria-label="Filtrar por tipo"
            value={filters.productType ?? ""}
            onChange={(event) => setFilters({ productType: (event.target.value || null) as ProductType | null })}
          >
            <option value="">Todos os tipos</option>
            {toOptions(PRODUCT_TYPE_LABELS).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filtrar por loja"
            className="max-w-[200px]"
            value={filters.sellerId ?? ""}
            onChange={(event) => setFilters({ sellerId: event.target.value || null })}
          >
            <option value="">Todas as lojas</option>
            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.name}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
}
