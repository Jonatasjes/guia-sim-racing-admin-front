"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import type { ComponentFilters } from "@/types/component";

import { parseComponentFilters, parseComponentPagination, toComponentSearchParams } from "./filters";

/** Lê e altera os filtros da listagem de componentes, que ficam na URL. */
export function useComponentFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const get = (key: string) => searchParams.get(key);
  const filters = parseComponentFilters(get);
  const { pageSize } = parseComponentPagination(get);

  function navigate(next: ComponentFilters, nextPage: number, nextPageSize: number) {
    const query = toComponentSearchParams(next, nextPage, nextPageSize).toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  return {
    filters,
    pending,
    // Mudar o filtro volta para a primeira página.
    setFilters: (next: Partial<ComponentFilters>) => navigate({ ...filters, ...next }, 1, pageSize),
    clearFilters: () => navigate({ search: "", componentType: null }, 1, pageSize),
    setPage: (next: number) => navigate(filters, next, pageSize),
    setPageSize: (next: number) => navigate(filters, 1, next),
  };
}
