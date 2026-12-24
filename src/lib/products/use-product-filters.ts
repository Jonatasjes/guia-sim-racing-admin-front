"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import type { ProductFilters } from "@/types/product";

import { EMPTY_FILTERS, parsePagination, parseProductFilters, toSearchParams } from "./filters";

/**
 * Filtros e paginação da listagem, guardados na URL. Mudar um filtro volta para a página 1;
 * a página é refeita no servidor com os novos parâmetros.
 */
export function useProductFilters() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const filters = parseProductFilters((key) => searchParams.get(key));
  const { page, pageSize } = parsePagination((key) => searchParams.get(key));

  function navigate(nextFilters: ProductFilters, nextPage: number, nextPageSize: number) {
    const query = toSearchParams(nextFilters, nextPage, nextPageSize).toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  // Lido da URL no momento da chamada (e não do render), para uma busca que termina depois
  // de um clique num filtro não desfazer esse clique.
  const latest = () => {
    const params = new URLSearchParams(window.location.search);
    return { filters: parseProductFilters((key) => params.get(key)), ...parsePagination((key) => params.get(key)) };
  };

  return {
    filters,
    page,
    pageSize,
    pending,
    setFilters: (changes: Partial<ProductFilters>) => {
      const current = latest();
      navigate({ ...current.filters, ...changes }, 1, current.pageSize);
    },
    clearFilters: () => navigate(EMPTY_FILTERS, 1, latest().pageSize),
    setPage: (nextPage: number) => navigate(latest().filters, nextPage, latest().pageSize),
    setPageSize: (nextPageSize: number) => navigate(latest().filters, 1, nextPageSize),
  };
}
