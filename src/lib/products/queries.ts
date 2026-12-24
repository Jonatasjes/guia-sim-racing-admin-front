import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { api } from "@/lib/api/client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { env } from "@/lib/config/env";
import { sanitizeReviewHtml } from "@/lib/rich-text/sanitize";
import type { ApiProductSummary, ProductFilters, ProductPage, ProductRow, ProductType } from "@/types/product";
import type { ProductDetail } from "@/types/product-detail";

import { toProductDetail } from "./detail";
import { EMPTY_FILTERS, hasActiveFilters, toFilterRequest } from "./filters";

export const PRODUCT_BRANDS_TAG = "product-brands";

type Result<T> = { status: "ok"; data: T } | { status: "error"; errors: string[] };

/** Resumo do produto da API com valores padrão nos campos que ela pode omitir. */
export function toRow(item: ApiProductSummary): ProductRow {
  return {
    id: item.id ?? "",
    sku: item.sku ?? "",
    name: item.name ?? "",
    brand: item.brand ?? "",
    model: item.model ?? "",
    status: item.status ?? "Active",
    isActive: item.isActive ?? true,
    productType: item.productType ?? "Kit",
    platforms: item.platforms ?? [],
    targetLevel: item.targetLevel ?? null,
    imageUrl: item.imageUrl ?? null,
  };
}

/** Uma página da listagem. Sem filtros usa o GET; com filtros, o POST /filter. */
export async function getProducts(filters: ProductFilters, page: number, pageSize: number): Promise<Result<ProductPage>> {
  try {
    const query = { params: { query: { page, pageSize } } };
    const { data, error } = hasActiveFilters(filters)
      ? await api.POST("/api/v1/products/filter", { ...query, body: toFilterRequest(filters) })
      : await api.GET("/api/v1/products", query);

    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return {
      status: "ok",
      data: {
        page: data.page ?? page,
        pageSize: data.pageSize ?? pageSize,
        totalCount: data.totalCount ?? 0,
        items: (data.items ?? []).map(toRow),
      },
    };
  } catch (error) {
    // Erros internos do Next (ex.: a pré-renderização interrompendo a chamada) não são falha da API.
    unstable_rethrow(error);
    console.error(`[getProducts] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

/** Total de produtos do catálogo, sem filtros. Null se a API não responder. */
export async function getCatalogTotal(): Promise<number | null> {
  try {
    const { data } = await api.GET("/api/v1/products", { params: { query: { page: 1, pageSize: 1 } } });
    return data?.totalCount ?? null;
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

/**
 * Marcas do catálogo, para o filtro. A API ainda não tem um endpoint de marcas, então
 * percorre a listagem de 100 em 100. Fica em cache por alguns minutos e a importação
 * invalida o cache (tag PRODUCT_BRANDS_TAG).
 */
export async function getProductBrands(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCT_BRANDS_TAG);

  const brands = new Set<string>();

  try {
    for (let page = 1; page <= 50; page++) {
      const { data } = await api.GET("/api/v1/products", { params: { query: { page, pageSize: 100 } } });
      if (!data?.items?.length) break;

      data.items.forEach((item) => item.brand && brands.add(item.brand));
      if (page * (data.pageSize ?? 100) >= (data.totalCount ?? 0)) break;
    }
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getProductBrands] Falha ao chamar a API em ${env.apiUrl}`, error);
  }

  return [...brands].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export type ProductResult = { status: "ok"; data: ProductDetail } | { status: "not-found" } | { status: "error"; errors: string[] };

/** O produto com componentes, ficha técnica e compatibilidades. */
export async function getProduct(id: string): Promise<ProductResult> {
  try {
    const { data, error, response } = await api.GET("/api/v1/products/{id}", { params: { path: { id } } });

    if (response.status === 404) return { status: "not-found" };
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return { status: "ok", data: { ...toProductDetail(data), reviewHtml: sanitizeReviewHtml(data.reviewContent) } };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getProduct] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

export type CompatibleResult = { status: "ok"; data: ProductRow[] } | { status: "not-found" } | { status: "error"; errors: string[] };

// Teto de segurança: 10 páginas de 100 produtos.
const COMPATIBLE_MAX_PAGES = 10;

/**
 * Produtos compatíveis com o produto `id`. A API compara as peças nos dois sentidos e inclui kits
 * que tenham alguma peça compatível. Percorre as páginas para mostrar todos de uma vez.
 */
export async function getCompatibleProducts(id: string): Promise<CompatibleResult> {
  const items: ProductRow[] = [];

  try {
    for (let page = 1; page <= COMPATIBLE_MAX_PAGES; page++) {
      const { data, error, response } = await api.POST("/api/v1/products/filter", {
        params: { query: { page, pageSize: 100 } },
        body: { compatibleWithProductId: id },
      });

      if (response.status === 404) return { status: "not-found" };
      if (error || !data) return { status: "error", errors: getErrorMessages(error) };

      items.push(...(data.items ?? []).map(toRow));
      if (!data.items?.length || page * (data.pageSize ?? 100) >= (data.totalCount ?? 0)) break;
    }

    return { status: "ok", data: items };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getCompatibleProducts] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

/** Primeiros produtos que batem com a busca (nome, marca, modelo ou SKU), para o seletor. Com `productType`, só os desse tipo. */
export async function searchProductOptions(search: string, productType?: ProductType, limit = 12): Promise<Result<ProductRow[]>> {
  const filters = { ...EMPTY_FILTERS, search: search.trim(), productTypes: productType ? [productType] : [] };
  const result = await getProducts(filters, 1, limit);
  return result.status === "ok" ? { status: "ok", data: result.data.items } : result;
}
