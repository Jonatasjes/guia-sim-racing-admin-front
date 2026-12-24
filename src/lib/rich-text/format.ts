/** Se o texto já é HTML (vem do editor) ou é texto simples (reviews antigos, da planilha). */
export const isHtml = (content: string) => /<\/?[a-z][\s\S]*?>/i.test(content);

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Converte texto simples em HTML: linhas em branco separam parágrafos e quebras simples viram
 * <br>. HTML passa direto. Assim reviews antigos abrem no editor e aparecem na página do mesmo jeito.
 */
export function toReviewHtml(content: string | null | undefined): string {
  const text = content?.trim() ?? "";
  if (!text) return "";
  if (isHtml(text)) return text;

  return text
    .split(/\n\s*\n/)
    .map((paragraph) => `<p>${escapeHtml(paragraph.trim()).replace(/\n/g, "<br>")}</p>`)
    .join("");
}
