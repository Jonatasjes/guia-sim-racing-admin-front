"use client";

import { SearchField } from "@/components/molecules";
import { useDebouncedField } from "@/lib/hooks/use-debounced-field";
import { useProductFilters } from "@/lib/products/use-product-filters";

/** Busca da listagem de produtos: atualiza a URL depois de uma pausa na digitação. */
export function ProductSearchBar() {
  const { filters, setFilters } = useProductFilters();
  const [search, setSearch] = useDebouncedField(filters.search, (value) => setFilters({ search: value }));

  return (
    <SearchField
      label="Buscar produtos"
      placeholder="Buscar por nome, marca, modelo ou SKU"
      value={search}
      onChange={(event) => setSearch(event.target.value)}
    />
  );
}
