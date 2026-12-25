"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ListingInput, PriceActionState } from "@/types/price";

/** Cadastra um anúncio do produto (listingId null) ou substitui os dados do que já existe. */
export async function saveListing(productId: string, listingId: string | null, input: ListingInput): Promise<PriceActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  const body = {
    sellerId: input.sellerId,
    url: input.url.trim(),
    affiliateUrl: input.affiliateUrl.trim() || null,
    sellerProductCode: input.sellerProductCode.trim() || null,
    isActive: input.isActive,
  };

  try {
    const { error, response } = listingId
      ? await adminApi.PUT("/api/v1/listings/{id}", { params: { path: { id: listingId } }, body })
      : await adminApi.POST("/api/v1/products/{id}/listings", { params: { path: { id: productId } }, body });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[saveListing] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  // Refaz a página com os dados novos.
  refresh();

  return { status: "success" };
}
