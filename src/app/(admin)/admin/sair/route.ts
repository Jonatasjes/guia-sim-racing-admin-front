import { cookies } from "next/headers";

import { LOGIN_PATH } from "@/lib/auth/routes";
import { SESSION_COOKIE } from "@/lib/auth/session";

/** Sai do admin. É POST para um link ou o prefetch não derrubarem a sessão sem querer. */
export async function POST() {
  (await cookies()).delete(SESSION_COOKIE);

  return new Response(null, { status: 303, headers: { Location: LOGIN_PATH } });
}
