"use server";

import { refresh } from "next/cache";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ImagesActionState } from "@/types/product-detail";

export type ImagesTarget = "product" | "component";

/** Acrescenta imagens ao produto (fotos próprias, ex.: kit montado) ou a uma peça. */
export async function addImages(target: ImagesTarget, id: string, imageUrls: string[]): Promise<ImagesActionState> {
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  try {
    const request = { params: { path: { id } }, body: { imageUrls } };
    const { error } =
      target === "product"
        ? await adminApi.POST("/api/v1/products/{id}/images", request)
        : await adminApi.POST("/api/v1/components/{id}/images", request);

    if (error) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[addImages] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  // Refaz a página para a galeria e os componentes mostrarem as imagens novas.
  refresh();

  return { status: "success" };
}
