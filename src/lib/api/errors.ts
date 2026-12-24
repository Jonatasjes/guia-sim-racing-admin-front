import type { components } from "./schema";

export type ApiErrorBody = components["schemas"]["ResponseErrorJson"];

export const UNREACHABLE_API_MESSAGE =
  "Não foi possível falar com a API. Confira se ela está rodando e tente de novo.";

/**
 * Extrai as mensagens do corpo de erro padrão da API (ResponseErrorJson). Se o
 * corpo vier em outro formato, devolve uma mensagem genérica.
 */
export function getErrorMessages(error: unknown): string[] {
  if (
    typeof error === "object" &&
    error !== null &&
    "errors" in error &&
    Array.isArray(error.errors)
  ) {
    const messages = error.errors.filter(
      (message): message is string => typeof message === "string",
    );

    if (messages.length > 0) return messages;
  }

  return ["A API devolveu um erro inesperado. Tente de novo."];
}
