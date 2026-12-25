"use server";

import { redirect } from "next/navigation";

import { api } from "@/lib/api/client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { NEXT_PARAM, PASSWORD_PATH, toSafePath } from "@/lib/auth/routes";
import { saveSession } from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import type { LoginState } from "@/types/auth";

/** Entra no admin. Com senha temporária, leva para a troca de senha. */
export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  let mustChangePassword: boolean;

  try {
    const { data, error } = await api.POST("/api/v1/auth/login", { body: { email, password } });

    if (!data?.accessToken || !data.expiresAt) return { errors: getErrorMessages(error), email };

    await saveSession(data.accessToken, data.expiresAt);
    mustChangePassword = data.mustChangePassword ?? false;
  } catch (error) {
    console.error(`[login] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { errors: [UNREACHABLE_API_MESSAGE], email };
  }

  redirect(mustChangePassword ? PASSWORD_PATH : toSafePath(formData.get(NEXT_PARAM)));
}
