import type { ProductType } from "@/types/product";

export type CatalogSummary = {
  totalProducts: number;
  totalComponents: number;
  totalCompatibilities: number;
  productsWithoutImages: number;
  productsByType: { productType: ProductType; count: number }[];
  productsByBrand: { brand: string; count: number }[];
  /** ISO em UTC; null se nunca houve importação registrada. */
  lastImportAt: string | null;
};
