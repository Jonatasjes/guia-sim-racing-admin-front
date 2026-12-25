"use server";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ImagesActionState } from "@/types/product-detail";

/** Grava o texto do review (HTML do editor). Vazio remove o texto. */
export async function updateReview(productId: string, reviewContent: string | null): Promise<ImagesActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  try {
    const { error, response } = await adminApi.PUT("/api/v1/products/{id}/review", {
      params: { path: { id: productId } },
      body: { reviewContent: reviewContent?.trim() || null },
    });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[updateReview] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  return { status: "success" };
}
