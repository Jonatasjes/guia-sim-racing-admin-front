import type { components } from "@/lib/api/schema";

import type { ProductRow, ProductType } from "./product";

type S = components["schemas"];

export type SellerType = S["SellerType"];
export type ListingStatus = S["ListingStatus"];
export type ApiProductPricing = S["ResponseProductPricingJson"];
export type ApiListing = S["ResponseListingJson"];

export type BestPrice = {
  sellerName: string;
  /** Quem vende no marketplace. Null em loja própria. */
  soldBy: string | null;
  isInternational: boolean;
  /** Observação que aparece no site, como a cor. */
  note: string | null;
  url: string;
  cashPrice: number;
  /** 0 é frete grátis; null é frete desconhecido. */
  shippingPrice: number | null;
};

/** Produto na visão geral de preços. */
export type ProductPricing = {
  product: ProductRow;
  bestPrice: BestPrice | null;
  averagePrice: number | null;
  sellerCount: number;
  lastCollectedAt: string | null;
  outdatedCount: number;
  suspiciousCount: number;
};

export type PricePage = { page: number; pageSize: number; totalCount: number; items: ProductPricing[] };

/** Anúncio do produto numa loja, com o preço mais recente. */
export type ListingRow = {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerType: SellerType;
  url: string;
  /** Link de afiliado; vazio quando não foi cadastrado. */
  affiliateUrl: string;
  sellerProductCode: string;
  isActive: boolean;
  status: ListingStatus;
  lastError: string | null;
  price: {
    collectedAt: string;
    cashPrice: number;
    installmentPrice: number | null;
    installmentCount: number | null;
    shippingPrice: number | null;
    inStock: boolean;
    /** Quem vende no marketplace. Null em loja própria. */
    soldBy: string | null;
    isInternational: boolean;
    /** Observação que aparece no site, como a cor. */
    note: string | null;
  } | null;
};

/** Anúncio ativo na lista de todos os produtos. */
export type ActiveListing = ListingRow & { productId: string };

export type ProductPrices = ProductPricing & { listings: ListingRow[] };

export type PricePoint = { id: string; collectedAt: string; cashPrice: number; inStock: boolean; soldBy: string | null };

/** Histórico de um anúncio: uma linha do gráfico. */
export type PriceSeries = { listingId: string; sellerName: string; points: PricePoint[] };

export type PriceSummary = {
  productsWithPrice: number;
  productsWithoutListings: number;
  outdatedListings: number;
  suspiciousListings: number;
  lastCollectedAt: string | null;
};

export type SellerRow = {
  id: string;
  name: string;
  websiteUrl: string;
  type: SellerType;
  isActive: boolean;
  listingCount: number;
  outdatedCount: number;
  lastCollectedAt: string | null;
};

export type PriceSituation = "com-preco" | "sem-preco" | "desatualizados" | "suspeitos";

/** Filtros da visão geral como aparecem na URL. */
export type PriceFilters = {
  search: string;
  productType: ProductType | null;
  sellerId: string | null;
  situation: PriceSituation | null;
};

/** O que os formulários enviam para salvar. */
export type SellerInput = { name: string; websiteUrl: string; type: SellerType; isActive: boolean };
export type ListingInput = { sellerId: string; url: string; affiliateUrl: string; sellerProductCode: string; isActive: boolean };
export type PriceInput = {
  cashPrice: number;
  installmentPrice: number | null;
  installmentCount: number | null;
  shippingPrice: number | null;
  inStock: boolean;
  /** Obrigatório em marketplace; null em loja própria. */
  soldBy: string | null;
  isInternational: boolean;
  /** Vazia deixa o preço sem observação. */
  note: string;
  /** ISO com fuso; null é agora. */
  collectedAt: string | null;
};

/** Linha da planilha de preços já lida, com o que faltou ou não deu para entender. */
export type SheetRow = {
  line: number;
  store: string;
  soldBy: string;
  url: string;
  affiliateUrl: string | null;
  cashPrice: number | null;
  installmentPrice: number | null;
  installmentCount: number | null;
  /** Null mantém o que o anúncio já tem. */
  isInternational: boolean | null;
  /** Null mantém a que o anúncio já tem; vazia apaga. */
  note: string | null;
  /** Por que a linha fica de fora sem ser um erro (sem link ou sem preço). */
  skipped: string | null;
  errors: string[];
};

export type ImportedListing = {
  line: number;
  status: S["ImportedListingStatus"];
  /** Null se a loja não estiver cadastrada. */
  sellerName: string | null;
  soldBy: string | null;
  /** O anúncio existe, mas está desativado, e continua assim. */
  isInactive: boolean;
  errors: string[];
};

export type ImportListingsState = { status: "success"; rows: ImportedListing[] } | { status: "error"; errors: string[] };

export type PriceActionState = { status: "success" } | { status: "error"; errors: string[] };
