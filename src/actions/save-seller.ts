"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { PriceActionState, SellerInput } from "@/types/price";

/** Cadastra a loja (id null) ou substitui os dados da que já existe. */
export async function saveSeller(id: string | null, input: SellerInput): Promise<PriceActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  const body = {
    name: input.name.trim(),
    websiteUrl: input.websiteUrl.trim() || null,
    type: input.type,
    isActive: input.isActive,
  };

  try {
    const { error, response } = id
      ? await adminApi.PUT("/api/v1/sellers/{id}", { params: { path: { id } }, body })
      : await adminApi.POST("/api/v1/sellers", { body });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[saveSeller] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  // Refaz a página com os dados novos.
  refresh();

  return { status: "success" };
}
