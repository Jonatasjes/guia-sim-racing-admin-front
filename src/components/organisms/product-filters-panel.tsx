"use client";

import { SlidersHorizontal } from "lucide-react";

import { Card, Checkbox, Heading } from "@/components/atoms";
import { FilterSection, RangeField } from "@/components/molecules";
import { useDebouncedField } from "@/lib/hooks/use-debounced-field";
import { validateRanges } from "@/lib/products/filters";
import {
  CATALOG_STATUS_LABELS,
  PLATFORM_FILTER_VALUES,
  PLATFORM_LABELS,
  PRODUCT_TYPE_LABELS,
  TARGET_LEVEL_LABELS,
  VISIBILITY_LABELS,
  toOptions,
} from "@/lib/products/labels";
import { useProductFilters } from "@/lib/products/use-product-filters";
import type { ProductFilters } from "@/types/product";

type ListKey = "productTypes" | "brands" | "platforms" | "targetLevels" | "statuses" | "visibility";

/** Painel lateral de filtros da listagem. Cada mudança vai para a URL e refaz a busca. */
export function ProductFiltersPanel({ brands }: { brands: string[] }) {
  const { filters, setFilters } = useProductFilters();

  const commit = (key: keyof ProductFilters) => (value: string) => setFilters({ [key]: value });
  const [minTorque, setMinTorque] = useDebouncedField(filters.minTorque, commit("minTorque"));
  const [maxTorque, setMaxTorque] = useDebouncedField(filters.maxTorque, commit("maxTorque"));
  const [minLoadCell, setMinLoadCell] = useDebouncedField(filters.minLoadCell, commit("minLoadCell"));
  const [maxLoadCell, setMaxLoadCell] = useDebouncedField(filters.maxLoadCell, commit("maxLoadCell"));

  // Valida o que está digitado, sem esperar a busca.
  const rangeErrors = validateRanges({ minTorque, maxTorque, minLoadCell, maxLoadCell });

  function toggle(key: ListKey, value: string, checked: boolean) {
    const current = filters[key] as string[];
    setFilters({ [key]: checked ? [...current, value] : current.filter((item) => item !== value) });
  }

  const groups: { key: ListKey; title: string; options: { value: string; label: string }[]; open?: boolean }[] = [
    { key: "productTypes", title: "Tipo", options: toOptions(PRODUCT_TYPE_LABELS), open: true },
    { key: "brands", title: "Marca", options: brands.map((brand) => ({ value: brand, label: brand })) },
    { key: "platforms", title: "Plataforma", options: toOptions(PLATFORM_LABELS, PLATFORM_FILTER_VALUES) },
    { key: "targetLevels", title: "Nível", options: toOptions(TARGET_LEVEL_LABELS) },
    { key: "statuses", title: "Status", options: toOptions(CATALOG_STATUS_LABELS) },
    { key: "visibility", title: "No site", options: toOptions(VISIBILITY_LABELS) },
  ];

  return (
    <Card aria-labelledby="filters-title">
      <div className="flex items-center gap-2 border-b border-line px-[15px] py-4">
        <SlidersHorizontal aria-hidden className="size-[18px] text-muted" strokeWidth={1.75} />
        <Heading level={2} size="base" id="filters-title">
          Filtros
        </Heading>
      </div>

      {groups.map((group) => (
        <FilterSection key={group.key} title={group.title} defaultOpen={group.open}>
          {group.options.length === 0 ? (
            <p className="text-xs text-muted">Nenhuma opção disponível.</p>
          ) : (
            <div className="grid gap-[7px]">
              {group.options.map((option) => (
                <Checkbox
                  key={option.value}
                  label={option.label}
                  checked={(filters[group.key] as string[]).includes(option.value)}
                  onChange={(event) => toggle(group.key, option.value, event.target.checked)}
                />
              ))}
            </div>
          )}
        </FilterSection>
      ))}

      <FilterSection title="Faixas técnicas" defaultOpen>
        <RangeField
          label="Torque da base (Nm)"
          name="Torque"
          min={minTorque}
          max={maxTorque}
          error={rangeErrors.torque}
          onMinChange={setMinTorque}
          onMaxChange={setMaxTorque}
        />
        <RangeField
          label="Célula de carga (kg)"
          name="Célula de carga"
          min={minLoadCell}
          max={maxLoadCell}
          error={rangeErrors.loadCell}
          onMinChange={setMinLoadCell}
          onMaxChange={setMaxLoadCell}
        />
      </FilterSection>
    </Card>
  );
}
