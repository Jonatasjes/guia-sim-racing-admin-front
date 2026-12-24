"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import type { PriceFilters } from "@/types/price";

import { EMPTY_PRICE_FILTERS, parsePriceFilters, parsePricePagination, toPriceSearchParams } from "./filters";

/** Lê e altera os filtros da visão geral de preços, que ficam na URL. */
export function usePriceFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function navigate(filters: PriceFilters, page: number, pageSize: number) {
    const query = toPriceSearchParams(filters, page, pageSize).toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  // Lido da URL no momento da chamada, para uma busca que termina depois de um clique num
  // filtro não desfazer esse clique.
  const latest = () => {
    const params = new URLSearchParams(window.location.search);
    const get = (key: string) => params.get(key);
    return { filters: parsePriceFilters(get), ...parsePricePagination(get) };
  };

  return {
    filters: parsePriceFilters((key) => searchParams.get(key)),
    pending,
    // Mudar o filtro volta para a primeira página.
    setFilters: (changes: Partial<PriceFilters>) => {
      const current = latest();
      navigate({ ...current.filters, ...changes }, 1, current.pageSize);
    },
    clearFilters: () => navigate(EMPTY_PRICE_FILTERS, 1, latest().pageSize),
    setPage: (page: number) => navigate(latest().filters, page, latest().pageSize),
    setPageSize: (pageSize: number) => navigate(latest().filters, 1, pageSize),
  };
}
