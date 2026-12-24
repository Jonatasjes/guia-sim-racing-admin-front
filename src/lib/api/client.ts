import "server-only";

import createClient from "openapi-fetch";

import { env } from "@/lib/config/env";

import type { paths } from "./schema";

/**
 * Client tipado da API .NET. Rotas, parâmetros e respostas vêm de `schema.d.ts`,
 * gerado a partir do Swagger com `npm run api:types`.
 *
 * Só roda no servidor (Server Components, Server Actions e Route Handlers): o
 * browser nunca fala direto com a API.
 */
export const api = createClient<paths>({
  baseUrl: env.apiUrl,
  headers: { "Accept-Language": "pt-BR" },
});
