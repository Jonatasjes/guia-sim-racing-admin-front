"use server";

import { updateTag } from "next/cache";

import { api } from "@/lib/api/client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import { PRODUCT_BRANDS_TAG } from "@/lib/products/queries";

import type { ImportCatalogState } from "@/types/catalog-import";

// Mesmo limite do CatalogController (MAX_FILE_SIZE).
const MAX_FILE_SIZE = 20 * 1024 * 1024;

export async function importCatalog(
  _previousState: ImportCatalogState,
  formData: FormData,
): Promise<ImportCatalogState> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui, e
  // não só na página.
  const accessError = await getAccessError();
  if (accessError) return { status: "error", errors: [accessError] };

  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", errors: ["Selecione a planilha do catálogo."] };
  }

  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return { status: "error", errors: ["A planilha precisa estar em .xlsx."] };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { status: "error", errors: ["A planilha passa do limite de 20 MB."] };
  }

  try {
    const { data, error } = await api.POST("/api/v1/catalog/import", {
      // O Swagger descreve o arquivo como string binária; aqui ele vai como File.
      body: { file: file as unknown as string },
      bodySerializer: () => {
        const body = new FormData();
        body.append("file", file, file.name);
        return body;
      },
    });

    if (error || !data) {
      return { status: "error", errors: getErrorMessages(error) };
    }

    // A planilha pode ter trazido marcas novas: a lista do filtro de produtos é refeita.
    updateTag(PRODUCT_BRANDS_TAG);

    return { status: "success", result: data };
  } catch (error) {
    // Aparece no terminal do `npm run dev`, com a causa real (conexão recusada,
    // certificado, timeout...). O usuário vê só a mensagem amigável.
    console.error(`[importCatalog] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}
