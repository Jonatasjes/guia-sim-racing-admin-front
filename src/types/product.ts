import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];

export type ProductType = Schemas["ProductType"];
export type Platform = Schemas["Platform"];
export type TargetLevel = Schemas["TargetLevel"];
export type CatalogStatus = Schemas["CatalogStatus"];
export type ProductFilterRequest = Schemas["RequestFilterProductJson"];
export type ApiProductSummary = Schemas["ResponseProductSummaryJson"];

/** Produto da listagem, já com valores padrão nos campos que a API pode omitir. */
/** Filtro por aparecer ou não no site. */
export type ProductVisibility = "ativos" | "desativados";

export type ProductRow = {
  id: string;
  sku: string;
  name: string;
  brand: string;
  model: string;
  status: CatalogStatus;
  /** false: desativado, não aparece no site. */
  isActive: boolean;
  productType: ProductType;
  platforms: Platform[];
  targetLevel: TargetLevel | null;
  imageUrl: string | null;
};

/** Produto compatível, com o melhor preço à vista. Null quando não há anúncio válido no momento. */
export type CompatibleProduct = ProductRow & { bestPrice: { cashPrice: number; sellerName: string; soldBy: string | null } | null };

export type ProductPage = {
  page: number;
  pageSize: number;
  totalCount: number;
  items: ProductRow[];
};

/** Filtros como aparecem na tela e na URL. As faixas ficam em texto, como o usuário digitou. */
export type ProductFilters = {
  search: string;
  productTypes: ProductType[];
  brands: string[];
  platforms: Platform[];
  targetLevels: TargetLevel[];
  statuses: CatalogStatus[];
  visibility: ProductVisibility[];
  minTorque: string;
  maxTorque: string;
  minLoadCell: string;
  maxLoadCell: string;
};

export type DeleteProductState = { status: "success"; name: string } | { status: "error"; errors: string[] };
