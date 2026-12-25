"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { PriceActionState, PriceInput } from "@/types/price";

/** Lança um preço no histórico do anúncio. */
export async function addPrice(listingId: string, input: PriceInput): Promise<PriceActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  try {
    const { error, response } = await adminApi.POST("/api/v1/listings/{id}/prices", { params: { path: { id: listingId } }, body: input });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[addPrice] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  // Refaz a página com os dados novos.
  refresh();

  return { status: "success" };
}
