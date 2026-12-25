export const HOME_PATH = "/";
export const LOGIN_PATH = "/admin/login";
export const PASSWORD_PATH = "/admin/senha";
export const LOGOUT_PATH = "/admin/sair";

/** Parâmetro do login com a página que a pessoa tentou abrir. */
export const NEXT_PARAM = "next";

/** Só aceita caminhos do próprio site, para o link do login não servir de atalho para outro endereço. */
export function toSafePath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return HOME_PATH;

  // O URL resolve casos como "//site.com" e "/\\site.com", que o navegador trata como outro site.
  const base = "http://local.invalid";
  const url = URL.canParse(value, base) ? new URL(value, base) : null;

  return url?.origin === base ? `${url.pathname}${url.search}` : HOME_PATH;
}
