"use client";

import { useEffect, useState } from "react";

import { SearchField } from "@/components/molecules";
import { COMPONENT_TYPE_GROUPS } from "@/lib/components/filters";
import { useComponentFilters } from "@/lib/components/use-component-filters";
import type { ComponentType } from "@/types/component";

/** Busca (SKU, marca, modelo) e botões de tipo da listagem de componentes. */
export function ComponentFilters() {
  const { filters, setFilters } = useComponentFilters();
  const [search, setSearch] = useState(filters.search);
  // Última busca vista na URL e a última enviada por este campo.
  const [urlSearch, setUrlSearch] = useState(filters.search);
  const [sentSearch, setSentSearch] = useState(filters.search);

  // A URL mudou por fora (ex.: "Limpar filtros"): o campo acompanha. Se a mudança foi a
  // busca que este campo enviou, mantém o que já foi digitado depois dela.
  if (filters.search !== urlSearch) {
    setUrlSearch(filters.search);
    if (filters.search !== sentSearch) setSearch(filters.search);
  }

  // Busca com espera curta depois da digitação.
  useEffect(() => {
    const value = search.trim();
    if (value === filters.search) return;
    const timer = setTimeout(() => {
      setSentSearch(value);
      setFilters({ search: value });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, filters.search, setFilters]);

  const chip = (value: ComponentType | null, label: string) => {
    const active = filters.componentType === value;
    return (
      <button
        key={value ?? "all"}
        type="button"
        aria-pressed={active}
        onClick={() => setFilters({ componentType: value })}
        className={`rounded-[7px] border px-2.5 py-1.5 text-sm ${
          active ? "border-foreground bg-foreground font-semibold text-background" : "border-line bg-surface text-muted hover:text-foreground"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="mt-6 grid gap-3">
      <SearchField
        label="Buscar componente"
        placeholder="Buscar por SKU, marca, modelo ou série"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div aria-label="Filtrar por tipo" className="flex flex-wrap gap-[7px]">
        {chip(null, "Todos")}
        {COMPONENT_TYPE_GROUPS.map((group) => chip(group.type, group.label))}
      </div>
    </div>
  );
}
