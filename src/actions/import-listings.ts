"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ImportListingsState, SheetRow } from "@/types/price";

/** Confere (dryRun) ou grava as linhas da planilha de preços do produto. */
export async function importListings(productId: string, rows: SheetRow[], dryRun: boolean): Promise<ImportListingsState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  const body = {
    dryRun,
    rows: rows.map((row) => ({
      line: row.line,
      store: row.store,
      url: row.url,
      affiliateUrl: row.affiliateUrl,
      soldBy: row.soldBy,
      cashPrice: row.cashPrice ?? 0,
      installmentPrice: row.installmentPrice,
      installmentCount: row.installmentCount,
      isInternational: row.isInternational,
      note: row.note,
    })),
  };

  try {
    const { data, error, response } = await adminApi.POST("/api/v1/products/{id}/listings/import", { params: { path: { id: productId } }, body });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };

    // Refaz a página com os dados novos.
    if (!dryRun) refresh();

    return {
      status: "success",
      rows: (data ?? []).map((row) => ({
        line: Number(row.line),
        status: row.status ?? "Invalid",
        sellerName: row.sellerName ?? null,
        soldBy: row.soldBy ?? null,
        isInactive: row.isInactive ?? false,
        errors: row.errors ?? [],
      })),
    };
  } catch (error) {
    console.error(`[importListings] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}
