import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { getAccessError } from "@/lib/auth/session";
import { env } from "@/lib/config/env";

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/**
 * Baixa a planilha do catálogo. Passa pelo servidor do Next, como o resto do admin: o navegador
 * nunca fala direto com a API. O proxy já exige o login; a checagem aqui é uma segunda barreira.
 */
export async function GET() {
  // Sempre na hora: a planilha reflete o banco no momento do download.
  await connection();

  const accessError = await getAccessError();
  if (accessError) return new Response(accessError, { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  try {
    const { data, error, response } = await adminApi.GET("/api/v1/catalog/export", { parseAs: "stream" });

    if (error || !data || !response.ok) {
      const message = getErrorMessages(error).join(" ") || "Não foi possível exportar a planilha.";
      return new Response(message, { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    // A API já manda o nome com a data; se não vier, usa um nome padrão.
    const fileName = /filename="?([^";]+)"?/i.exec(response.headers.get("content-disposition") ?? "")?.[1] ?? "catalogo-guia-sim-racing.xlsx";

    return new Response(data, {
      headers: {
        "Content-Type": XLSX,
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[exportar catálogo] Falha ao chamar a API em ${env.apiUrl}`, error);
    return new Response(UNREACHABLE_API_MESSAGE, { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}
