import type { ActiveListing, SellerRow } from "@/types/price";

import { daysSince } from "./format";

export const CAPTURE_PATH = "/admin/precos/capturar";
export const REVIEW_PATH = "/admin/precos/conferir";

/** Dias sem conferir para o anúncio entrar na lista, antes de ficar desatualizado (7 dias). */
export const REVIEW_AFTER_DAYS = 5;

/** O que o favorito leu na página da loja. Os valores vêm como texto, para o formulário mostrar e validar. */
export type Capture = {
  url: string;
  title: string;
  cashPrice: string;
  installmentCount: string;
  installmentValue: string;
  soldBy: string;
  /** A página diz que o anúncio está pausado, finalizado ou sem estoque. */
  unavailable: boolean;
  /** O preço é "a partir de" e muda com as opções escolhidas na página, sem mudar o link. */
  startingAt: boolean;
  /** Anúncio que a pessoa abriu pela lista de conferência ou escolheu na tela. */
  listingId: string | null;
  /** Se ele foi escolhido na tela, e então vale mesmo que o link pareça de outro. */
  chosen: boolean;
};

/** Parâmetro da tela com o anúncio escolhido entre os da mesma página. */
export const CHOSEN_PARAM = "anuncio";

const UUID = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const LISTING_MARK = new RegExp(`[#&]guia=(${UUID})`, "i");

/**
 * Link para abrir o anúncio na loja, com o id dele depois do #. Essa parte não é enviada à loja, e o
 * favorito a devolve: em página com vários vendedores, só o endereço não diz qual anúncio é.
 */
export const toReviewUrl = ({ id, url }: Pick<ActiveListing, "id" | "url">) => `${url}${url.includes("#") ? "&" : "#"}guia=${id}`;

const MAX_URL_LENGTH = 1000;

/** Lê os parâmetros enviados pelo favorito. Null se não vier um link válido. */
export function parseCapture(get: (key: string) => string | undefined): Capture | null {
  const raw = get("url") ?? "";
  const url = cleanListingUrl(raw.replace(LISTING_MARK, ""));
  const chosen = new RegExp(`^${UUID}$`, "i").exec(get(CHOSEN_PARAM) ?? "")?.[0] ?? null;
  if (!url || url.length > MAX_URL_LENGTH) return null;

  const text = (key: string, max: number) => (get(key) ?? "").replace(/\s+/g, " ").trim().slice(0, max);

  return {
    url,
    title: text("titulo", 200),
    cashPrice: text("preco", 20),
    installmentCount: text("parcelas", 2),
    installmentValue: text("parcela", 20),
    soldBy: text("vendedor", 100),
    unavailable: get("indisponivel") === "1",
    startingAt: get("apartir") === "1",
    listingId: (chosen ?? LISTING_MARK.exec(raw)?.[1] ?? null)?.toLowerCase() ?? null,
    chosen: chosen !== null,
  };
}

const hostOf = (url: URL) => url.hostname.toLowerCase().replace(/^www\./, "");
const isSameSite = (host: string, site: string) => host === site || host.endsWith(`.${site}`);
const isMercadoLivre = (url: URL) => isSameSite(hostOf(url), "mercadolivre.com.br");

/** Códigos que identificam o anúncio num link do Mercado Livre, como no MercadoLivreLink da API. */
function mercadoLivreCodes(url: URL) {
  // Os filtros da página vêm codificados (item_id%3AMLB...), depois do ? ou do #.
  const parameters = (url.search + url.hash).replace(/%3A/gi, ":").replace(/%3D/gi, "=");

  return {
    /** Página de catálogo (/p/), com ofertas de vários vendedores. */
    catalog: /\/p\/MLB(\d+)/i.exec(url.pathname)?.[1] ?? null,
    /** Página de produto de um vendedor só (/up/). */
    userProduct: /\/up\/MLBU(\d+)/i.exec(url.pathname)?.[1] ?? null,
    item: (/^\/MLB-?(\d+)/i.exec(url.pathname) ?? /(?:item_id[:=]|wid=)MLB(\d+)/i.exec(parameters))?.[1] ?? null,
  };
}

/** O link sem o rastreamento do Mercado Livre, mantendo o código do anúncio. Null se não for http/https. */
export function cleanListingUrl(raw: string): string | null {
  if (!URL.canParse(raw)) return null;
  const url = new URL(raw);
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (!isMercadoLivre(url)) return url.href;

  const { catalog, userProduct, item } = mercadoLivreCodes(url);
  const filter = item && (catalog || userProduct) ? `?pdp_filters=item_id%3AMLB${item}` : "";
  return `${url.origin}${url.pathname}${filter}`;
}

const isSameName = (a: string | null | undefined, b: string) => Boolean(a) && a!.localeCompare(b, "pt-BR", { sensitivity: "accent" }) === 0;

type Matchable = Pick<ActiveListing, "id" | "url" | "price">;

/** O anúncio já cadastrado que corresponde ao que o favorito leu. */
export function findListing<T extends Matchable>(listings: T[], captured: Pick<Capture, "url" | "soldBy" | "listingId" | "chosen">): T | null {
  const opened = listings.find((listing) => listing.id.toLowerCase() === captured.listingId) ?? null;
  if (opened && captured.chosen) return opened;

  const byLink = findByLink(listings, captured);
  if (!opened || !URL.canParse(opened.url)) return byLink;

  const target = new URL(captured.url);
  const url = new URL(opened.url);
  if (!isMercadoLivre(target)) {
    // O link é o mesmo em produtos montáveis (ex.: cockpit com e sem banco), então vale o que foi aberto.
    const sameVariant = !variantOf(url) || !variantOf(target) || variantOf(url) === variantOf(target);
    return hostOf(url) === hostOf(target) && sameVariant && (!byLink || pageOf(url) === pageOf(target)) ? opened : byLink;
  }

  const from = mercadoLivreCodes(url);
  const to = mercadoLivreCodes(target);
  // A pessoa pode ter ido para outro produto na mesma aba.
  if (from.catalog !== to.catalog || from.userProduct !== to.userProduct) return byLink;
  // A loja trocou a oferta aberta por uma que também está cadastrada: o preço é dessa outra.
  if (byLink && from.item && to.item && from.item !== to.item) return byLink;

  return opened;
}

const pageOf = (url: URL) => hostOf(url) + url.pathname.replace(/\/$/, "");
/** Variação do produto (tamanho, modelo) no link das lojas em Shopify. */
const variantOf = (url: URL) => url.searchParams.get("variant");

/** Anúncios da mesma página: de outros vendedores no catálogo do Mercado Livre, ou de outras versões do produto na loja. */
export function findSamePage<T extends Matchable>(listings: T[], listingUrl: string): T[] {
  const target = new URL(listingUrl);
  if (!isMercadoLivre(target)) return listings.filter(({ url }) => URL.canParse(url) && pageOf(new URL(url)) === pageOf(target));

  const catalog = mercadoLivreCodes(target).catalog;
  if (!catalog) return [];

  return listings.filter(({ url }) => URL.canParse(url) && isMercadoLivre(new URL(url)) && mercadoLivreCodes(new URL(url)).catalog === catalog);
}

function findByLink<T extends Matchable>(listings: T[], captured: Pick<Capture, "url" | "soldBy">): T | null {
  const target = new URL(captured.url);
  const candidates = listings.flatMap((listing) => (URL.canParse(listing.url) ? [{ listing, url: new URL(listing.url) }] : []));

  if (!isMercadoLivre(target)) {
    const address = (url: URL) => pageOf(url) + withoutTracking(url);
    const same = candidates.filter(({ url }) => address(url) === address(target));
    // Mais de um produto com o mesmo link: a tela pergunta qual é.
    return same.length === 1 ? same[0].listing : null;
  }

  const codes = mercadoLivreCodes(target);
  const known = candidates.filter(({ url }) => isMercadoLivre(url)).map((candidate) => ({ ...candidate, codes: mercadoLivreCodes(candidate.url) }));

  const sameItem = known.filter((candidate) => codes.item && candidate.codes.item === codes.item);
  if (sameItem.length > 0) {
    return (sameItem.find(({ listing }) => isSameName(listing.price?.soldBy, captured.soldBy)) ?? sameItem[0]).listing;
  }

  // Falta o código da oferta em um dos dois links: a página /up/ é de um vendedor só, mas na de catálogo
  // só dá para saber que é o mesmo anúncio se o vendedor também for o mesmo.
  const samePage = known.find(
    (candidate) =>
      !(codes.item && candidate.codes.item) &&
      ((codes.userProduct && candidate.codes.userProduct === codes.userProduct) ||
        (codes.catalog && candidate.codes.catalog === codes.catalog && isSameName(candidate.listing.price?.soldBy, captured.soldBy))),
  );
  return samePage?.listing ?? null;
}

/** Os parâmetros que não são de rastreamento, em ordem: podem indicar a cor ou a versão. */
function withoutTracking(url: URL) {
  return [...url.searchParams]
    .filter(([name]) => !/^(utm_.*|gclid|gbraid|wbraid|gad_.*|srsltid|fbclid|msclkid|awc)$/i.test(name))
    .map(([name, value]) => `&${name}=${value}`)
    .sort()
    .join("");
}

/** Lojas com favorito, para reconhecer pelo nome quando o site não foi preenchido no cadastro. */
const KNOWN_STORES = [
  { site: "mercadolivre.com.br", name: /^mercado\s*livre$/i },
  { site: "cockpitextremeracing.com.br", name: /^extreme\s*sim\s*racing$/i },
  { site: "cellfy.com.br", name: /^cellfy$/i },
];

/** A loja cadastrada a que o link pertence, pelo site dela. */
export function findSeller(sellers: SellerRow[], listingUrl: string): SellerRow | null {
  const url = new URL(listingUrl);
  const bySite = sellers.find((seller) => URL.canParse(seller.websiteUrl) && isSameSite(hostOf(url), hostOf(new URL(seller.websiteUrl))));

  const known = KNOWN_STORES.find(({ site }) => isSameSite(hostOf(url), site));

  return bySite ?? (known ? (sellers.find((seller) => known.name.test(seller.name.trim())) ?? null) : null);
}

/** Se o anúncio precisa ser conferido: sem preço, com erro, ou perto de ficar desatualizado. */
export function needsReview(listing: Pick<ActiveListing, "status" | "price">, now = new Date()) {
  if (!listing.price || listing.status === "Outdated" || listing.status === "NoPrice") return true;
  // Por dia do calendário, como a tela mostra: preços do mesmo dia entram juntos na lista.
  return daysSince(listing.price.collectedAt, now) >= REVIEW_AFTER_DAYS;
}
