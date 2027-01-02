"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ListingInput, PriceActionState, PriceInput } from "@/types/price";

/**
 * Cadastra um anúncio que já está sem estoque. A importação de preços sempre considera em estoque, então aqui
 * o anúncio e o preço são criados em duas chamadas.
 */
export async function addOutOfStockListing(productId: string, listing: ListingInput, price: PriceInput): Promise<PriceActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  try {
    const created = await adminApi.POST("/api/v1/products/{id}/listings", {
      params: { path: { id: productId } },
      body: {
        sellerId: listing.sellerId,
        url: listing.url.trim(),
        affiliateUrl: listing.affiliateUrl.trim() || null,
        sellerProductCode: listing.sellerProductCode.trim() || null,
        isActive: listing.isActive,
      },
    });
    if (created.error || !created.data?.id) return { status: "error", errors: getErrorMessages(created.error) };

    const priced = await adminApi.POST("/api/v1/listings/{id}/prices", {
      params: { path: { id: created.data.id } },
      body: { ...price, inStock: false },
    });

    // Refaz a página com os dados novos: o anúncio já existe, mesmo que o preço não tenha entrado.
    refresh();

    if (priced.error || !priced.response.ok) {
      return { status: "error", errors: ["O anúncio foi cadastrado, mas sem o preço. Clique no favorito de novo para lançar.", ...getErrorMessages(priced.error)] };
    }
  } catch (error) {
    console.error(`[addOutOfStockListing] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  return { status: "success" };
}
