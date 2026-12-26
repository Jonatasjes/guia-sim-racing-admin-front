import type { components } from "@/lib/api/schema";

import type { ProductRow } from "./product";

type S = components["schemas"];

export type ComparisonStatus = S["ComparisonStatus"];
export type ApiComparisonSummary = S["ResponseComparisonSummaryJson"];

/** Comparação da listagem, já com valores padrão nos campos que a API pode omitir. */
export type ComparisonRow = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  status: ComparisonStatus;
  /** Ficou com menos de 2 produtos ativos ou com tipos diferentes: não aparece no site até ser corrigida. */
  isPending: boolean;
  products: ProductRow[];
};

export type ComparisonDetail = ComparisonRow & {
  /** Texto em HTML, como sai do editor. */
  content: string | null;
  /** Link do vídeo no YouTube. */
  youtubeUrl: string | null;
};

/** O que o formulário envia para salvar. */
export type ComparisonInput = {
  title: string;
  slug: string;
  summary: string;
  content: string | null;
  youtubeUrl: string;
  status: ComparisonStatus;
  productIds: string[];
};

export type ComparisonActionState = { status: "success" } | { status: "error"; errors: string[] };
