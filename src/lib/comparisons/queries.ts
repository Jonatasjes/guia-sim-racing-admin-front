import "server-only";

import { unstable_rethrow } from "next/navigation";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { env } from "@/lib/config/env";
import { toRow } from "@/lib/products/queries";
import type { ApiComparisonSummary, ComparisonDetail, ComparisonRow } from "@/types/comparison";

function toComparisonRow(item: ApiComparisonSummary): ComparisonRow {
  return {
    id: item.id ?? "",
    slug: item.slug ?? "",
    title: item.title ?? "",
    summary: item.summary ?? null,
    status: item.status ?? "Draft",
    isPending: item.isPending ?? false,
    products: (item.products ?? []).map(toRow),
  };
}

export type ComparisonListResult = { status: "ok"; data: ComparisonRow[] } | { status: "error"; errors: string[] };

/** Comparações em que o produto aparece, incluindo rascunhos e pendentes. */
export async function getProductComparisons(productId: string): Promise<ComparisonListResult> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/comparisons", { params: { query: { page: 1, pageSize: 100, productId } } });

    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return { status: "ok", data: (data.items ?? []).map(toComparisonRow) };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getProductComparisons] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

export type ComparisonResult = { status: "ok"; data: ComparisonDetail } | { status: "not-found" } | { status: "error"; errors: string[] };

/** A comparação com o texto, para edição. */
export async function getComparison(id: string): Promise<ComparisonResult> {
  try {
    const { data, error, response } = await adminApi.GET("/api/v1/comparisons/{id}", { params: { path: { id } } });

    if (response.status === 404) return { status: "not-found" };
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return { status: "ok", data: { ...toComparisonRow(data), content: data.content ?? null, youtubeUrl: data.youtubeUrl ?? null } };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getComparison] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}
