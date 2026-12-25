"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ImagesActionState } from "@/types/product-detail";

/** Grava o link do vídeo de review do produto. Link vazio remove o vídeo. */
export async function updateYoutubeUrl(productId: string, youtubeUrl: string | null): Promise<ImagesActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  try {
    const { error, response } = await adminApi.PUT("/api/v1/products/{id}/youtube", {
      params: { path: { id: productId } },
      body: { youtubeUrl: youtubeUrl?.trim() || null },
    });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[updateYoutubeUrl] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  // Refaz a página para a seção Review mostrar o vídeo novo.
  refresh();

  return { status: "success" };
}
