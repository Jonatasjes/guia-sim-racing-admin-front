const TIME_ZONE = "America/Sao_Paulo";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: TIME_ZONE });
const dateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: TIME_ZONE });
// O formato sv-SE é AAAA-MM-DD, o mesmo dos campos de data.
const isoDay = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeZone: TIME_ZONE });

export const formatPrice = (value: number) => currency.format(value);
export const formatDate = (iso: string | number) => date.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

/** Dia no horário de Brasília, como AAAA-MM-DD. */
export const toDay = (value: Date) => isoDay.format(value);

export function formatShipping(value: number | null) {
  if (value === null) return "Frete não informado";
  return value === 0 ? "Frete grátis" : `+ ${formatPrice(value)} de frete`;
}

/**
 * "vendido por Fulano", ou null quando não há o que mostrar: loja própria, vendedor não informado ou o
 * próprio site vendendo.
 */
export function formatSoldBy(sellerName: string, soldBy: string | null) {
  if (!soldBy || soldBy.localeCompare(sellerName, "pt-BR", { sensitivity: "base" }) === 0) return null;
  return `vendido por ${soldBy}`;
}

export const INTERNATIONAL_LABEL = "Compra internacional";

/** O mesmo limite da API. */
export const PRICE_NOTE_MAX_LENGTH = 200;

/** Quantos dias do calendário de Brasília se passaram desde a data. */
export function daysSince(iso: string, now = new Date()) {
  return Math.round((Date.parse(toDay(now)) - Date.parse(toDay(new Date(iso)))) / 86_400_000);
}

/** "Hoje", "Ontem" ou "Há 5 dias", contando dias do calendário de Brasília. */
export function formatDaysAgo(iso: string, now = new Date()) {
  const days = daysSince(iso, now);
  if (days <= 0) return "Hoje";
  return days === 1 ? "Ontem" : `Há ${days} dias`;
}

/**
 * Lê um valor digitado em reais: "4.299,90", "4299,90", "4299.90" ou "R$ 4.299". Null se não for um
 * número com até 2 casas decimais.
 */
export function parsePrice(text: string): number | null {
  const raw = text.replace(/R\$|\s/g, "");
  // Com vírgula, ou com pontos só de milhar ("4.299"), o ponto não é decimal.
  const normalized = raw.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(raw) ? raw.replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".") : raw;
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Number(normalized) : null;
}
