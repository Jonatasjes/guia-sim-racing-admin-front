import "server-only";

import sanitizeHtml from "sanitize-html";

import { toReviewHtml } from "./format";

/**
 * Deixa só as marcações que o editor do review produz. Tudo o resto (scripts, estilos, eventos,
 * iframes...) sai, mesmo que tenha entrado pela planilha.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ["h2", "h3", "p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "blockquote", "a", "hr"],
  // target e rel são os que o transformTags acrescenta; o usuário não define nenhum dos dois.
  allowedAttributes: { a: ["href", "target", "rel"] },
  allowedSchemes: ["http", "https", "mailto"],
  // Links do review abrem em outra aba e não passam reputação para o site de destino.
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer nofollow" }),
    b: "strong",
    i: "em",
  },
};

/** HTML do review pronto para exibir. Vazio quando não há texto. */
export function sanitizeReviewHtml(content: string | null | undefined): string {
  const html = toReviewHtml(content);
  return html ? sanitizeHtml(html, OPTIONS) : "";
}
