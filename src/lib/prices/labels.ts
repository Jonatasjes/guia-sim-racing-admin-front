import type { ListingStatus, PriceSituation, SellerType } from "@/types/price";

export const SELLER_TYPE_LABELS: Record<SellerType, string> = {
  Store: "Loja própria",
  Marketplace: "Marketplace",
};

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  Current: "Atual",
  Suspicious: "Suspeito",
  OutOfStock: "Sem estoque",
  Outdated: "Desatualizado",
  NoPrice: "Sem preço",
  Inactive: "Desativado",
};

export const LISTING_STATUS_TONES: Record<ListingStatus, "success" | "warn" | "default"> = {
  Current: "success",
  Suspicious: "warn",
  OutOfStock: "default",
  Outdated: "warn",
  NoPrice: "default",
  Inactive: "default",
};

export const PRICE_SITUATION_LABELS: Record<PriceSituation, string> = {
  "com-preco": "Com preço",
  "sem-preco": "Sem preço",
  desatualizados: "Com desatualizados",
  suspeitos: "Com suspeitos",
};

/** Mesmo prazo da API (ProductPricing.OUTDATED_AFTER_DAYS), só para os textos. */
export const OUTDATED_AFTER_DAYS = 7;
