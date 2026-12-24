import type { components } from "@/lib/api/schema";

import type { CatalogStatus, Platform, ProductType, TargetLevel } from "./product";

type S = components["schemas"];

export type ApiProduct = S["ResponseProductJson"];
export type ApiProductComponent = S["ResponseProductComponentJson"];
/** Dados da peça, venha ela dentro de um produto (com quantidade) ou do detalhe do componente. */
export type ApiComponentData = Omit<ApiProductComponent, "quantity"> & { quantity?: number };
export type ApiComponentReference = S["ResponseComponentReferenceJson"];

/** Peça citada por outra (compatibilidade, peça obrigatória, peça combinada). */
export type ComponentRef = {
  id: string;
  /** Produto avulso dessa peça, para o link. Null se ela só vem em kits. */
  productId: string | null;
  name: string;
  sku: string;
  mainImageUrl: string | null;
};

export type SpecItem = { label: string; value: string };

export type CompatibilityItem = {
  id: string;
  other: ComponentRef;
  connectionMode: string;
  platforms: string;
  required: ComponentRef | null;
  notes: string | null;
  sourceReference: string | null;
};

export type CompatibilityGroup = { label: string; items: CompatibilityItem[] };

export type ComponentDetail = {
  id: string;
  productId: string | null;
  sku: string;
  typeLabel: string;
  name: string;
  quantity: number;
  mainImageUrl: string | null;
  imageUrls: string[];
  specs: SpecItem[];
  notes: string | null;
  compatibilityCount: number;
  compatibilityGroups: CompatibilityGroup[];
};

export type ProductDetail = {
  id: string;
  sku: string;
  name: string;
  brand: string;
  model: string;
  series: string | null;
  status: CatalogStatus;
  /** false: desativado, não aparece no site. */
  isActive: boolean;
  productType: ProductType;
  platforms: Platform[];
  connections: string;
  weight: string;
  targetLevel: TargetLevel | null;
  levelNotes: string | null;
  notes: string | null;
  url: string | null;
  /** Texto do review como está no banco (HTML do editor ou texto simples antigo). */
  reviewContent: string | null;
  /** O review limpo, pronto para exibir. Vazio quando não há texto. */
  reviewHtml: string;
  youtubeUrl: string | null;
  mainImageUrl: string | null;
  imageUrls: string[];
  /** O produto não tem imagem própria: a galeria mostra as imagens das peças. */
  usesComponentImages: boolean;
  components: ComponentDetail[];
  /** Produto que é uma peça só (volante avulso, base...): a tela mostra a ficha dela direto, sem cartão. */
  singleComponent: ComponentDetail | null;
  /** Onde "Adicionar imagens" do produto grava: na peça, quando o produto é ela e não tem fotos próprias. */
  imagesTarget: { target: "product" | "component"; id: string; name: string; currentUrls: string[] };
};

export type ImagesActionState = { status: "success" } | { status: "error"; errors: string[] };
