"use server";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ComparisonActionState, ComparisonInput } from "@/types/comparison";

/** Cria a comparação (id null) ou substitui os dados da que já existe. As regras são validadas pela API. */
export async function saveComparison(id: string | null, input: ComparisonInput): Promise<ComparisonActionState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  const body = {
    title: input.title.trim(),
    slug: input.slug.trim() || null,
    summary: input.summary.trim() || null,
    content: input.content,
    youtubeUrl: input.youtubeUrl.trim() || null,
    status: input.status,
    productIds: input.productIds,
  };

  try {
    const { error, response } = id
      ? await adminApi.PUT("/api/v1/comparisons/{id}", { params: { path: { id } }, body })
      : await adminApi.POST("/api/v1/comparisons", { body });

    if (error || !response.ok) return { status: "error", errors: getErrorMessages(error) };
  } catch (error) {
    console.error(`[saveComparison] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }

  return { status: "success" };
}
