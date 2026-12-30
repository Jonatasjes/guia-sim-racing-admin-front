import type { components } from "@/lib/api/schema";

import type { Platform, ProductRow } from "./product";

type S = components["schemas"];

export type SetupStatus = S["SetupStatus"];
export type ApiSetupSummary = S["ResponseSetupSummaryJson"];
export type ApiSetupIssue = S["ResponseSetupIssueJson"];

/** Produto do setup, com o melhor preço à vista. Null sem preço atual. */
export type SetupProduct = ProductRow & { price: number | null; sellerName: string | null };

/** Opcional do setup, com quando ele vale a pena. */
export type SetupOption<P extends ProductRow = SetupProduct> = { product: P; note: string };

/** Ponto a conferir, já em texto. Não impede de publicar. */
export type SetupIssue = {
  message: string;
  /** Onde resolver. Null quando é na própria tela do setup. */
  link: { href: string; label: string } | null;
};

export type SetupRow = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  status: SetupStatus;
  platforms: Platform[];
  /** Um produto foi excluído ou desativado: não aparece no site até ser salvo de novo. */
  isPending: boolean;
  /** Null se algum produto está sem preço atual. */
  totalPrice: number | null;
  updatedAt: string;
  products: SetupProduct[];
  /** Não entram no total. */
  options: SetupOption[];
  issues: SetupIssue[];
};

export type SetupDetail = SetupRow & {
  /** Texto em HTML, como sai do editor. */
  content: string | null;
};

/** O que o formulário envia para salvar. */
export type SetupInput = {
  title: string;
  slug: string;
  summary: string;
  content: string | null;
  status: SetupStatus;
  platforms: Platform[];
  productIds: string[];
  options: { productId: string; note: string }[];
};

export type SaveSetupState = { status: "success"; id: string } | { status: "error"; errors: string[] };
export type DeleteSetupState = { status: "success" } | { status: "error"; errors: string[] };
