"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ImagesActionState } from "@/types/product-detail";

/** Ativa ou desativa o produto no site. Nada é apagado. */
export async function setProductActive(productId: string, isActive: boolean): Promise<ImagesActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  try {
    const { error, response } = await adminApi.PUT("/api/v1/products/{id}/active", {
      params: { path: { id: productId } },
      body: { isActive },
    });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[setProductActive] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  refresh();

  return { status: "success" };
}
