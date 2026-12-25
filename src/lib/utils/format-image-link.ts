/** Endereço do site, sem barra no fim. As imagens dos produtos ficam lá (guia-sim-racing-site/public/images). */
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001").replace(/\/+$/, "");

/**
 * Endereço de uma imagem da pasta public/images do site (ex.: "/moza-r5.webp" →
 * "http://localhost:3001/images/moza-r5.webp"). Links completos (http/https) ficam como estão.
 */
export function formatImageLink(link: string) {
  if (/^https?:\/\//i.test(link)) return link;

  const path = link.startsWith("/") ? link : `/${link}`;
  return `${SITE_URL}${path.startsWith("/images/") ? "" : "/images"}${path}`;
}
