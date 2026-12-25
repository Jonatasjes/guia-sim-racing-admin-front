import { NextResponse, type NextRequest } from "next/server";

import { HOME_PATH, LOGIN_PATH, LOGOUT_PATH, NEXT_PARAM, PASSWORD_PATH, toSafePath } from "@/lib/auth/routes";
import { checkToken, SESSION_COOKIE } from "@/lib/auth/session";

/** Confere o login antes de qualquer página do admin. O painel fica na raiz, então ela também entra. */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Sair funciona sempre. As Server Actions conferem o login elas mesmas: um redirecionamento aqui
  // faria a tela perder o que a pessoa estava preenchendo.
  if (pathname === LOGOUT_PATH || isServerAction(request)) return NextResponse.next();

  const status = await checkToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === LOGIN_PATH) {
    if (status === "admin") return redirectTo(request, toSafePath(request.nextUrl.searchParams.get(NEXT_PARAM)));
    if (status === "password-change") return redirectTo(request, PASSWORD_PATH);
    return NextResponse.next();
  }

  if (status === "admin") return NextResponse.next();

  if (status === "password-change") {
    return pathname === PASSWORD_PATH ? NextResponse.next() : redirectTo(request, PASSWORD_PATH);
  }

  const next = pathname + search;
  return redirectTo(request, next === HOME_PATH ? LOGIN_PATH : `${LOGIN_PATH}?${NEXT_PARAM}=${encodeURIComponent(next)}`);
}

function isServerAction(request: NextRequest) {
  return request.method === "POST" && request.headers.has("next-action");
}

function redirectTo(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, request.url), 303);
}

export const config = {
  matcher: ["/", "/admin/:path*"],
};
