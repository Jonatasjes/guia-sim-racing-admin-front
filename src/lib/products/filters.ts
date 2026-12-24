import type {
  CatalogStatus,
  Platform,
  ProductFilterRequest,
  ProductFilters,
  ProductType,
  ProductVisibility,
  TargetLevel,
} from "@/types/product";

import { CATALOG_STATUS_LABELS, PLATFORM_LABELS, PRODUCT_TYPE_LABELS, TARGET_LEVEL_LABELS, VISIBILITY_LABELS } from "./labels";

export const DEFAULT_PAGE_SIZE = 20;
export const PAGE_SIZE_OPTIONS = [10, 20, 50];

/** Nomes dos parâmetros na URL da listagem. */
const KEYS = {
  search: "busca",
  productTypes: "tipos",
  brands: "marcas",
  platforms: "plataformas",
  targetLevels: "niveis",
  statuses: "status",
  visibility: "noSite",
  minTorque: "torqueMin",
  maxTorque: "torqueMax",
  minLoadCell: "celulaMin",
  maxLoadCell: "celulaMax",
  page: "pagina",
  pageSize: "porPagina",
} as const;

export const EMPTY_FILTERS: ProductFilters = {
  search: "",
  productTypes: [],
  brands: [],
  platforms: [],
  targetLevels: [],
  statuses: [],
  visibility: [],
  minTorque: "",
  maxTorque: "",
  minLoadCell: "",
  maxLoadCell: "",
};

type Getter = (key: string) => string | null | undefined;

const list = (value: string | null | undefined) =>
  (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

/** Só aceita valores conhecidos do enum, ignorando o que vier digitado errado na URL. */
const enumList = <T extends string>(value: string | null | undefined, labels: Record<T, string>) =>
  list(value).filter((item): item is T => item in labels);

const positiveInt = (value: string | null | undefined, fallback: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

export function parseProductFilters(get: Getter): ProductFilters {
  return {
    search: (get(KEYS.search) ?? "").trim(),
    productTypes: enumList<ProductType>(get(KEYS.productTypes), PRODUCT_TYPE_LABELS),
    brands: list(get(KEYS.brands)),
    platforms: enumList<Platform>(get(KEYS.platforms), PLATFORM_LABELS),
    targetLevels: enumList<TargetLevel>(get(KEYS.targetLevels), TARGET_LEVEL_LABELS),
    statuses: enumList<CatalogStatus>(get(KEYS.statuses), CATALOG_STATUS_LABELS),
    visibility: enumList<ProductVisibility>(get(KEYS.visibility), VISIBILITY_LABELS),
    minTorque: get(KEYS.minTorque) ?? "",
    maxTorque: get(KEYS.maxTorque) ?? "",
    minLoadCell: get(KEYS.minLoadCell) ?? "",
    maxLoadCell: get(KEYS.maxLoadCell) ?? "",
  };
}

export function parsePagination(get: Getter) {
  const pageSize = positiveInt(get(KEYS.pageSize), DEFAULT_PAGE_SIZE);

  return {
    page: positiveInt(get(KEYS.page), 1),
    pageSize: PAGE_SIZE_OPTIONS.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
  };
}

/** Monta a query string; campos vazios e valores padrão ficam de fora para a URL ficar curta. */
export function toSearchParams(filters: ProductFilters, page = 1, pageSize = DEFAULT_PAGE_SIZE) {
  const params = new URLSearchParams();

  const set = (key: string, value: string | string[]) => {
    const text = Array.isArray(value) ? value.join(",") : value.trim();
    if (text) params.set(key, text);
  };

  set(KEYS.search, filters.search);
  set(KEYS.productTypes, filters.productTypes);
  set(KEYS.brands, filters.brands);
  set(KEYS.platforms, filters.platforms);
  set(KEYS.targetLevels, filters.targetLevels);
  set(KEYS.statuses, filters.statuses);
  set(KEYS.visibility, filters.visibility);
  set(KEYS.minTorque, filters.minTorque);
  set(KEYS.maxTorque, filters.maxTorque);
  set(KEYS.minLoadCell, filters.minLoadCell);
  set(KEYS.maxLoadCell, filters.maxLoadCell);
  if (page > 1) params.set(KEYS.page, String(page));
  if (pageSize !== DEFAULT_PAGE_SIZE) params.set(KEYS.pageSize, String(pageSize));

  return params;
}

const toNumber = (value: string) => {
  if (value.trim() === "") return null;
  const number = Number(value.replace(",", "."));
  return Number.isFinite(number) ? number : null;
};

export type RangeErrors = { torque?: string; loadCell?: string };

/** Mesmas regras da API, para avisar antes de buscar. */
export function validateRanges(filters: Pick<ProductFilters, "minTorque" | "maxTorque" | "minLoadCell" | "maxLoadCell">) {
  const errors: RangeErrors = {};
  const [minTorque, maxTorque] = [toNumber(filters.minTorque), toNumber(filters.maxTorque)];
  const [minLoadCell, maxLoadCell] = [toNumber(filters.minLoadCell), toNumber(filters.maxLoadCell)];

  if ([minTorque, maxTorque].some((value) => value !== null && value < 0)) {
    errors.torque = "O torque não pode ser negativo.";
  } else if (minTorque !== null && maxTorque !== null && minTorque > maxTorque) {
    errors.torque = "O torque mínimo não pode ser maior que o torque máximo.";
  }

  if ([minLoadCell, maxLoadCell].some((value) => value !== null && value < 0)) {
    errors.loadCell = "A célula de carga não pode ser negativa.";
  } else if (minLoadCell !== null && maxLoadCell !== null && minLoadCell > maxLoadCell) {
    errors.loadCell = "A carga mínima não pode ser maior que a carga máxima.";
  }

  return errors;
}

export function hasActiveFilters(filters: ProductFilters) {
  return toSearchParams(filters).size > 0;
}

/** Corpo do POST /products/filter; o que está vazio não vai. */
export function toFilterRequest(filters: ProductFilters): ProductFilterRequest {
  const request: ProductFilterRequest = {};

  if (filters.search) request.search = filters.search;
  if (filters.productTypes.length) request.productTypes = filters.productTypes;
  if (filters.brands.length) request.brands = filters.brands;
  if (filters.platforms.length) request.platforms = filters.platforms;
  if (filters.targetLevels.length) request.targetLevels = filters.targetLevels;
  if (filters.statuses.length) request.statuses = filters.statuses;
  // As duas opções marcadas é o mesmo que nenhuma.
  if (filters.visibility.length === 1) request.isActive = filters.visibility[0] === "ativos";

  const ranges = {
    minPeakTorqueNm: toNumber(filters.minTorque),
    maxPeakTorqueNm: toNumber(filters.maxTorque),
    minLoadCellCapacityKg: toNumber(filters.minLoadCell),
    maxLoadCellCapacityKg: toNumber(filters.maxLoadCell),
  };

  for (const [key, value] of Object.entries(ranges)) {
    if (value !== null) request[key as keyof typeof ranges] = value;
  }

  return request;
}
