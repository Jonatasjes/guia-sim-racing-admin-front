/**
 * Caminho de uma imagem guardada na pasta public/images (ex.: "/moza-r5.webp" → "/images/moza-r5.webp").
 * Links completos (http/https) e caminhos que já começam com /images ficam como estão.
 */
export const formatImageLink = (link: string) =>
  /^https?:\/\//i.test(link) || link.startsWith("/images/") ? link : `/images${link.startsWith("/") ? "" : "/"}${link}`;
