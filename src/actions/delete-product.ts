"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { DeleteProductState } from "@/types/product";

/**
 * Exclui o produto. Com `redirectTo` (ex.: a partir da página de detalhe, que deixa de existir),
 * leva para essa página em vez de devolver o resultado.
 */
export async function deleteProduct(id: string, name: string, redirectTo?: string): Promise<DeleteProductState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  try {
    const { error, response } = await adminApi.DELETE("/api/v1/products/{id}", { params: { path: { id } } });

    if (error || !response.ok) {
      return { status: "error", errors: getErrorMessages(error) };
    }
  } catch (error) {
    console.error(`[deleteProduct] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  // Refaz a página atual: a lista já volta sem o produto excluído.
  refresh();

  if (redirectTo) redirect(redirectTo);

  return { status: "success", name };
}
