import { isUuid } from "@/lib/products/compatibility";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/labels";
import type { PriceFilters, PriceSituation } from "@/types/price";
import type { ProductType } from "@/types/product";

import { PRICE_SITUATION_LABELS } from "./labels";

export const PRICE_PAGE_SIZE = 20;
export const PRICE_PAGE_SIZE_OPTIONS = [10, 20, 50];
export const EMPTY_PRICE_FILTERS: PriceFilters = { search: "", productType: null, sellerId: null, situation: null };

/** Nomes dos parâmetros na URL da visão geral de preços. */
const KEYS = { search: "busca", productType: "tipo", sellerId: "loja", situation: "situacao", page: "pagina", pageSize: "porPagina" } as const;

type Getter = (key: string) => string | null | undefined;

const positiveInt = (value: string | null | undefined, fallback: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

export function parsePriceFilters(get: Getter): PriceFilters {
  const type = get(KEYS.productType) ?? "";
  const sellerId = get(KEYS.sellerId) ?? "";
  const situation = get(KEYS.situation) ?? "";

  return {
    search: (get(KEYS.search) ?? "").trim().slice(0, 100),
    productType: Object.hasOwn(PRODUCT_TYPE_LABELS, type) ? (type as ProductType) : null,
    sellerId: isUuid(sellerId) ? sellerId : null,
    situation: Object.hasOwn(PRICE_SITUATION_LABELS, situation) ? (situation as PriceSituation) : null,
  };
}

export function parsePricePagination(get: Getter) {
  const pageSize = positiveInt(get(KEYS.pageSize), PRICE_PAGE_SIZE);
  return {
    page: positiveInt(get(KEYS.page), 1),
    pageSize: PRICE_PAGE_SIZE_OPTIONS.includes(pageSize) ? pageSize : PRICE_PAGE_SIZE,
  };
}

export function toPriceSearchParams(filters: PriceFilters, page = 1, pageSize = PRICE_PAGE_SIZE) {
  const params = new URLSearchParams();
  if (filters.search) params.set(KEYS.search, filters.search);
  if (filters.productType) params.set(KEYS.productType, filters.productType);
  if (filters.sellerId) params.set(KEYS.sellerId, filters.sellerId);
  if (filters.situation) params.set(KEYS.situation, filters.situation);
  if (page > 1) params.set(KEYS.page, String(page));
  if (pageSize !== PRICE_PAGE_SIZE) params.set(KEYS.pageSize, String(pageSize));
  return params;
}

/** Períodos do gráfico de histórico, em dias. */
export const HISTORY_PERIODS = [
  { days: 30, label: "30 dias" },
  { days: 90, label: "90 dias" },
  { days: 365, label: "1 ano" },
];

export const historyPeriodOf = (value: string | undefined) =>
  HISTORY_PERIODS.find((period) => String(period.days) === value)?.days ?? 90;
