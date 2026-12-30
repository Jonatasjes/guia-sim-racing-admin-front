"use server";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { SaveSetupState, SetupInput } from "@/types/setup";

/** Cria o setup (id null) ou substitui os dados do que já existe. As regras são validadas pela API. */
export async function saveSetup(id: string | null, input: SetupInput): Promise<SaveSetupState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  const body = {
    title: input.title.trim(),
    slug: input.slug.trim() || null,
    summary: input.summary.trim() || null,
    content: input.content,
    status: input.status,
    platforms: input.platforms,
    productIds: input.productIds,
    options: input.options.map(({ productId, note }) => ({ productId, note: note.trim() || null })),
  };

  try {
    const { data, error, response } = id
      ? await adminApi.PUT("/api/v1/setups/{id}", { params: { path: { id } }, body })
      : await adminApi.POST("/api/v1/setups", { body });

    if (error || !response.ok || !data?.id) return { status: "error", errors: getErrorMessages(error) };

    return { status: "success", id: data.id };
  } catch (error) {
    console.error(`[saveSetup] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}
