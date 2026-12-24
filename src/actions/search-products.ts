"use server";

import { env } from "@/lib/config/env";
import { searchProductOptions } from "@/lib/products/queries";
import type { ProductRow } from "@/types/product";

export type SearchProductsState = { status: "ok"; items: ProductRow[] } | { status: "error"; errors: string[] };

/** Busca produtos para o seletor da página de compatibilidade. */
export async function searchProducts(query: string): Promise<SearchProductsState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  if (!env.adminEnabled) return { status: "error", errors: ["Área administrativa desativada."] };

  const result = await searchProductOptions(query.slice(0, 100));
  return result.status === "ok" ? { status: "ok", items: result.data } : result;
}
