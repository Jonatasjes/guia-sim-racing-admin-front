import "server-only";

import { unstable_rethrow } from "next/navigation";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { env } from "@/lib/config/env";
import { toRow } from "@/lib/products/queries";
import type { ApiSetupSummary, SetupDetail, SetupProduct, SetupRow } from "@/types/setup";

import { toIssue } from "./issues";

const toProduct = (product: NonNullable<ApiSetupSummary["products"]>[number]): SetupProduct => ({
  ...toRow(product),
  price: product.bestPrice?.cashPrice ?? null,
  sellerName: product.bestPrice?.sellerName ?? null,
});

function toSetupRow(item: ApiSetupSummary): SetupRow {
  const products = (item.products ?? []).map(toProduct);
  const options = (item.options ?? []).flatMap(({ product, note }) => (product ? [{ product: toProduct(product), note: note ?? "" }] : []));
  const names = new Map([...products, ...options.map((option) => option.product)].map((product) => [product.id, product.name]));

  return {
    id: item.id ?? "",
    slug: item.slug ?? "",
    title: item.title ?? "",
    summary: item.summary ?? null,
    status: item.status ?? "Draft",
    platforms: item.platforms ?? [],
    isPending: item.isPending ?? false,
    totalPrice: item.totalPrice ?? null,
    updatedAt: item.updatedAt ?? "",
    products,
    options,
    issues: (item.issues ?? []).map((issue) => toIssue(issue, names)),
  };
}

export type SetupListResult = { status: "ok"; data: SetupRow[] } | { status: "error"; errors: string[] };

/** Todos os setups, incluindo rascunhos e pendentes. */
export async function getSetups(): Promise<SetupListResult> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/setups");

    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return { status: "ok", data: data.map(toSetupRow) };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getSetups] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

export type SetupResult = { status: "ok"; data: SetupDetail } | { status: "not-found" } | { status: "error"; errors: string[] };

/** O setup com o texto, para edição. */
export async function getSetup(id: string): Promise<SetupResult> {
  try {
    const { data, error, response } = await adminApi.GET("/api/v1/setups/{id}", { params: { path: { id } } });

    if (response.status === 404) return { status: "not-found" };
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return { status: "ok", data: { ...toSetupRow(data), content: data.content ?? null } };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getSetup] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}
