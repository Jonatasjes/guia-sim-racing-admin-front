"use server";

import { redirect } from "next/navigation";

import { api } from "@/lib/api/client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { HOME_PATH, LOGIN_PATH } from "@/lib/auth/routes";
import { authHeaders, getSessionToken, saveSession } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { ChangePasswordState } from "@/types/auth";

/** Troca a senha e guarda o token novo, já com acesso ao admin. Quem confere o login aqui é a API. */
export async function changePassword(_previous: ChangePasswordState, formData: FormData): Promise<ChangePasswordState> {
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");

  if (newPassword !== formData.get("confirmation")) {
    return { errors: ["A confirmação está diferente da nova senha."] };
  }

  const token = await getSessionToken();
  let expired = !token;

  if (token) {
    try {
      const { data, error, response } = await api.PUT("/api/v1/auth/password", {
        headers: authHeaders(token),
        body: { currentPassword, newPassword },
      });

      expired = response.status === 401;

      if (!expired) {
        if (!data?.accessToken || !data.expiresAt) return { errors: getErrorMessages(error) };

        await saveSession(data.accessToken, data.expiresAt);
      }
    } catch (error) {
      console.error(`[changePassword] Falha ao chamar a API em ${env.apiUrl}`, error);
      return { errors: [UNREACHABLE_API_MESSAGE] };
    }
  }

  redirect(expired ? LOGIN_PATH : HOME_PATH);
}
