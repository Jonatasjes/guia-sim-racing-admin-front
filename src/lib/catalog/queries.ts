import "server-only";

import { unstable_rethrow } from "next/navigation";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { env } from "@/lib/config/env";
import type { CatalogSummary } from "@/types/catalog-summary";

type Result<T> = { status: "ok"; data: T } | { status: "error"; errors: string[] };

/** Totais do catálogo para o painel inicial (GET /catalog/summary). */
export async function getCatalogSummary(): Promise<Result<CatalogSummary>> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/catalog/summary");
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return {
      status: "ok",
      data: {
        totalProducts: data.totalProducts ?? 0,
        totalComponents: data.totalComponents ?? 0,
        totalCompatibilities: data.totalCompatibilities ?? 0,
        productsWithoutImages: data.productsWithoutImages ?? 0,
        productsByType: (data.productsByType ?? []).flatMap((item) =>
          item.productType ? [{ productType: item.productType, count: item.count ?? 0 }] : [],
        ),
        productsByBrand: (data.productsByBrand ?? []).map((item) => ({ brand: item.brand ?? "", count: item.count ?? 0 })),
        lastImportAt: data.lastImportAt ?? null,
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getCatalogSummary] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}
