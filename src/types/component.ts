import type { components } from "@/lib/api/schema";

import type { CatalogStatus, ProductType } from "./product";
import type { ComponentDetail } from "./product-detail";

type S = components["schemas"];

export type ComponentType = S["ComponentType"];
export type ApiComponentSummary = S["ResponseComponentSummaryJson"];
export type ApiComponentDetail = S["ResponseComponentDetailJson"];

/** Componente da listagem, já com valores padrão. */
export type ComponentRow = {
  id: string;
  productId: string | null;
  sku: string;
  name: string;
  componentType: ComponentType;
  status: CatalogStatus;
  mainImageUrl: string | null;
  imageCount: number;
  productCount: number;
  compatibilityCount: number;
};

export type ComponentPage = { page: number; pageSize: number; totalCount: number; items: ComponentRow[] };

/** Filtros da listagem como aparecem na URL. */
export type ComponentFilters = { search: string; componentType: ComponentType | null };

/** Produto que contém a peça. */
export type ComponentProduct = {
  id: string;
  sku: string;
  name: string;
  productType: ProductType;
  status: CatalogStatus;
  quantity: number;
  imageUrl: string | null;
};

/** Detalhe do componente: a peça (ficha, imagens, compatibilidades) e onde ela aparece. */
export type ComponentPageDetail = ComponentDetail & {
  brand: string;
  model: string;
  series: string | null;
  status: CatalogStatus;
  componentType: ComponentType;
  products: ComponentProduct[];
};
