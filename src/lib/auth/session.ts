import "server-only";

import { cookies } from "next/headers";

import { api } from "@/lib/api/client";
import { UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { env } from "@/lib/config/env";

export const SESSION_COOKIE = "guia-session";

/**
 * - admin: acesso liberado
 * - password-change: entrou com senha temporária e só pode trocá-la
 * - none: sem login, token inválido ou expirado
 * - unreachable: a API não respondeu, então não dá para saber
 */
export type SessionStatus = "admin" | "password-change" | "none" | "unreachable";

const TIMEOUT_MS = 10_000;

export const authHeaders = (token: string) => ({ Authorization: `Bearer ${token}` });

/** Confere o token na API: só ela tem o segredo que assina, então a existência do cookie não prova nada. */
export async function checkToken(token: string | undefined): Promise<SessionStatus> {
  if (!token) return "none";

  try {
    const { response } = await api.GET("/api/v1/auth/session", {
      headers: authHeaders(token),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (response.ok) return "admin";
    if (response.status === 403) return "password-change";
    if (response.status === 401) return "none";

    console.error(`[checkToken] A API respondeu ${response.status} ao conferir a sessão`);
  } catch (error) {
    console.error(`[checkToken] Falha ao chamar a API em ${env.apiUrl}`, error);
  }

  return "unreachable";
}

export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** Guarda o token num cookie que o JavaScript do navegador não lê. */
export async function saveSession(token: string, expiresAt: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

/**
 * Para as Server Actions do admin, que podem ser chamadas direto e por isso conferem o login elas
 * mesmas. Devolve a mensagem de erro, ou null com o acesso liberado.
 */
export async function getAccessError(): Promise<string | null> {
  const status = await checkToken(await getSessionToken());

  if (status === "admin") return null;
  if (status === "unreachable") return UNREACHABLE_API_MESSAGE;

  return "Sua sessão expirou. Entre de novo em outra aba e repita a ação aqui, para não perder o que preencheu.";
}
