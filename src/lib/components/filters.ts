import { COMPONENT_TYPE_LABELS } from "@/lib/products/labels";
import type { ComponentFilters, ComponentType } from "@/types/component";

export const COMPONENT_PAGE_SIZE = 20;
export const COMPONENT_PAGE_SIZE_OPTIONS = [10, 20, 50];

/** Nomes dos parâmetros na URL da listagem de componentes. */
export const COMPONENT_KEYS = { search: "busca", componentType: "tipo", page: "pagina", pageSize: "porPagina" } as const;

type Getter = (key: string) => string | null | undefined;

const positiveInt = (value: string | null | undefined, fallback: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

export function parseComponentFilters(get: Getter): ComponentFilters {
  const type = get(COMPONENT_KEYS.componentType) ?? "";
  return {
    search: (get(COMPONENT_KEYS.search) ?? "").trim(),
    componentType: type in COMPONENT_TYPE_LABELS ? (type as ComponentType) : null,
  };
}

export function parseComponentPagination(get: Getter) {
  const pageSize = positiveInt(get(COMPONENT_KEYS.pageSize), COMPONENT_PAGE_SIZE);
  return {
    page: positiveInt(get(COMPONENT_KEYS.page), 1),
    pageSize: COMPONENT_PAGE_SIZE_OPTIONS.includes(pageSize) ? pageSize : COMPONENT_PAGE_SIZE,
  };
}

export function toComponentSearchParams(filters: ComponentFilters, page = 1, pageSize = COMPONENT_PAGE_SIZE) {
  const params = new URLSearchParams();
  if (filters.search) params.set(COMPONENT_KEYS.search, filters.search);
  if (filters.componentType) params.set(COMPONENT_KEYS.componentType, filters.componentType);
  if (page > 1) params.set(COMPONENT_KEYS.page, String(page));
  if (pageSize !== COMPONENT_PAGE_SIZE) params.set(COMPONENT_KEYS.pageSize, String(pageSize));
  return params;
}

/** Tipos na ordem dos botões de filtro, com o nome no plural. */
export const COMPONENT_TYPE_GROUPS: { type: ComponentType; label: string }[] = [
  { type: "WheelBase", label: "Bases" },
  { type: "SteeringWheel", label: "Volantes" },
  { type: "Pedal", label: "Pedais" },
  { type: "Shifter", label: "Câmbios" },
  { type: "Handbrake", label: "Freios de mão" },
  { type: "Accessory", label: "Acessórios" },
  { type: "Cockpit", label: "Cockpits" },
  { type: "Seat", label: "Bancos" },
  { type: "MonitorStand", label: "Suportes de monitor" },
];
