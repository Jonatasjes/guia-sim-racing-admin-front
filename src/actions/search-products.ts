"use server";

import { getAccessError } from "@/lib/auth/session";
import { searchProductOptions } from "@/lib/products/queries";
import type { ProductRow, ProductType } from "@/types/product";

export type SearchProductsState = { status: "ok"; items: ProductRow[] } | { status: "error"; errors: string[] };

/** Busca produtos para o seletor (compatibilidade e comparações). Com `productType`, só os desse tipo. */
export async function searchProducts(query: string, productType?: ProductType): Promise<SearchProductsState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  const result = await searchProductOptions(query.slice(0, 100), productType);
  return result.status === "ok" ? { status: "ok", items: result.data } : result;
}
