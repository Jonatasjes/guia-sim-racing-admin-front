import { EMPTY_PRICE_FILTERS } from "@/lib/prices/filters";
import type { PriceFilters } from "@/types/price";
import type { ProductFilterRequest } from "@/types/product";

export type PendingKey = "sem-imagem" | "sem-review" | "sem-nivel" | "so-em-kits" | "sem-preco" | "precos-desatualizados";

export type PendingTab = {
  key: PendingKey;
  label: string;
  /** Explica o critério, embaixo do título da lista. */
  description: string;
} & (
  | { kind: "product"; filter: ProductFilterRequest }
  | { kind: "price"; filters: PriceFilters }
  | { kind: "component"; query: { hasImages?: boolean; onlyInKits?: boolean } }
);

/** Abas da página de pendências, na ordem em que aparecem. Produtos desativados não entram. */
export const PENDING_TABS: PendingTab[] = [
  {
    key: "sem-imagem",
    label: "Sem imagem",
    description: "Produtos sem imagem própria e sem imagem em nenhuma das peças.",
    kind: "product",
    filter: { isActive: true, hasImages: false },
  },
  {
    key: "sem-review",
    label: "Sem review",
    description: "Produtos sem texto de review e sem vídeo do YouTube.",
    kind: "product",
    filter: { isActive: true, hasReview: false },
  },
  {
    key: "sem-nivel",
    label: "Sem nível indicado",
    description: "Produtos sem o nível de piloto indicado (iniciante, intermediário...).",
    kind: "product",
    filter: { isActive: true, hasTargetLevel: false },
  },
  {
    key: "so-em-kits",
    label: "Peças só em kits",
    description: "Peças que aparecem em kits, mas não são vendidas sozinhas em nenhum produto avulso.",
    kind: "component",
    query: { onlyInKits: true },
  },
  {
    key: "sem-preco",
    label: "Sem preço",
    description: "Produtos sem melhor preço: não têm anúncio ou nenhum anúncio está válido no momento.",
    kind: "price",
    filters: { ...EMPTY_PRICE_FILTERS, situation: "sem-preco" },
  },
  {
    key: "precos-desatualizados",
    label: "Preços desatualizados",
    description: "Produtos com algum anúncio sem coleta há mais de 7 dias ou com erro na última coleta.",
    kind: "price",
    filters: { ...EMPTY_PRICE_FILTERS, situation: "desatualizados" },
  },
];

export const PENDING_PAGE_SIZE = 20;

export const pendingTabOf = (key: string | null | undefined) => PENDING_TABS.find((tab) => tab.key === key) ?? PENDING_TABS[0];
