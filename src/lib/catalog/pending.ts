import type { ProductFilterRequest } from "@/types/product";

export type PendingKey = "sem-imagem" | "sem-review" | "sem-nivel" | "so-em-kits";

export type PendingTab = {
  key: PendingKey;
  label: string;
  /** Explica o critério, embaixo do título da lista. */
  description: string;
} & (
  | { kind: "product"; filter: ProductFilterRequest }
  | { kind: "component"; query: { hasImages?: boolean; onlyInKits?: boolean } }
);

/** Abas da página de pendências, na ordem em que aparecem. */
export const PENDING_TABS: PendingTab[] = [
  {
    key: "sem-imagem",
    label: "Sem imagem",
    description: "Produtos sem imagem própria e sem imagem em nenhuma das peças.",
    kind: "product",
    filter: { hasImages: false },
  },
  {
    key: "sem-review",
    label: "Sem review",
    description: "Produtos sem texto de review e sem vídeo do YouTube.",
    kind: "product",
    filter: { hasReview: false },
  },
  {
    key: "sem-nivel",
    label: "Sem nível indicado",
    description: "Produtos sem o nível de piloto indicado (iniciante, intermediário...).",
    kind: "product",
    filter: { hasTargetLevel: false },
  },
  {
    key: "so-em-kits",
    label: "Peças só em kits",
    description: "Peças que aparecem em kits, mas não são vendidas sozinhas em nenhum produto avulso.",
    kind: "component",
    query: { onlyInKits: true },
  },
];

export const PENDING_PAGE_SIZE = 20;

export const pendingTabOf = (key: string | null | undefined) => PENDING_TABS.find((tab) => tab.key === key) ?? PENDING_TABS[0];
