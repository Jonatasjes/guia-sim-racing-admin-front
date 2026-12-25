"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { api } from "@/lib/api/client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import { PRODUCT_BRANDS_TAG } from "@/lib/products/queries";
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
    const { error, response } = await api.DELETE("/api/v1/products/{id}", { params: { path: { id } } });

    if (error || !response.ok) {
      return { status: "error", errors: getErrorMessages(error) };
    }
  } catch (error) {
    console.error(`[deleteProduct] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  // A marca pode ter saído do catálogo junto com o produto. O updateTag também refaz a
  // página atual, então a lista já volta sem o produto excluído.
  updateTag(PRODUCT_BRANDS_TAG);

  if (redirectTo) redirect(redirectTo);

  return { status: "success", name };
}
