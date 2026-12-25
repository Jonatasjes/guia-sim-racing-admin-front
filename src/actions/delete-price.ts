"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { PriceActionState } from "@/types/price";

/** Apaga um preço lançado errado no histórico do anúncio. */
export async function deletePrice(listingId: string, priceId: string): Promise<PriceActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  try {
    const { error, response } = await adminApi.DELETE("/api/v1/listings/{id}/prices/{priceId}", {
      params: { path: { id: listingId, priceId } },
    });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[deletePrice] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  // Refaz a página com os dados novos.
  refresh();

  return { status: "success" };
}
