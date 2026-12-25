import "server-only";

import createClient from "openapi-fetch";

import { authHeaders, getSessionToken } from "@/lib/auth/session";
import { env } from "@/lib/config/env";

import type { paths } from "./schema";

/**
 * Client da API para o admin: manda o token de quem está logado. Lê o cookie da requisição, então não
 * funciona dentro de "use cache". O site público usa o `api`, de `client.ts`.
 */
export const adminApi = createClient<paths>({
  baseUrl: env.apiUrl,
  headers: { "Accept-Language": "pt-BR" },
  // No fetch, e não num middleware do openapi-fetch: o middleware sorteia um id antes de ler o cookie, e o
  // Next não aceita valor aleatório na pré-renderização.
  async fetch(request) {
    const token = await getSessionToken();
    if (token) request.headers.set("Authorization", authHeaders(token).Authorization);

    return fetch(request);
  },
});
