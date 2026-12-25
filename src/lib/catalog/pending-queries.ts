import "server-only";

import { unstable_rethrow } from "next/navigation";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { env } from "@/lib/config/env";
import { CATALOG_STATUS_LABELS, COMPONENT_TYPE_LABELS, PRODUCT_TYPE_LABELS } from "@/lib/products/labels";
import { getPrices } from "@/lib/prices/queries";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type { PendingPage } from "@/types/pending";

import { PENDING_TABS, type PendingKey, type PendingTab } from "./pending";

type Result<T> = { status: "ok"; data: T } | { status: "error"; errors: string[] };

const image = (url?: string | null) => (url ? formatImageLink(url) : null);

/** Uma página da lista de uma aba. A API filtra; nada de varrer todas as páginas aqui. */
export async function getPendingPage(tab: PendingTab, page: number, pageSize: number): Promise<Result<PendingPage>> {
  try {
    const query = { page, pageSize };

    if (tab.kind === "price") {
      const result = await getPrices(tab.filters, page, pageSize, true);
      if (result.status === "error") return result;

      return {
        status: "ok",
        data: {
          ...result.data,
          items: result.data.items.map(({ product }) => ({
            id: product.id,
            href: `/admin/precos/${product.id}`,
            name: product.name,
            sku: product.sku,
            typeLabel: PRODUCT_TYPE_LABELS[product.productType],
            statusLabel: CATALOG_STATUS_LABELS[product.status],
            imageUrl: product.imageUrl,
          })),
        },
      };
    }

    if (tab.kind === "product") {
      const { data, error } = await adminApi.POST("/api/v1/products/filter", { params: { query }, body: tab.filter });
      if (error || !data) return { status: "error", errors: getErrorMessages(error) };

      return {
        status: "ok",
        data: {
          page: data.page ?? page,
          pageSize: data.pageSize ?? pageSize,
          totalCount: data.totalCount ?? 0,
          items: (data.items ?? []).map((item) => ({
            id: item.id ?? "",
            href: `/admin/produtos/${item.id}`,
            name: item.name ?? "",
            sku: item.sku ?? "",
            typeLabel: PRODUCT_TYPE_LABELS[item.productType ?? "Kit"],
            statusLabel: CATALOG_STATUS_LABELS[item.status ?? "Active"],
            imageUrl: image(item.imageUrl),
          })),
        },
      };
    }

    const { data, error } = await adminApi.GET("/api/v1/components", { params: { query: { ...query, ...tab.query } } });
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return {
      status: "ok",
      data: {
        page: data.page ?? page,
        pageSize: data.pageSize ?? pageSize,
        totalCount: data.totalCount ?? 0,
        items: (data.items ?? []).map((item) => ({
          id: item.id ?? "",
          href: `/admin/componentes/${item.id}`,
          name: [item.brand, item.model].filter(Boolean).join(" "),
          sku: item.sku ?? "",
          typeLabel: COMPONENT_TYPE_LABELS[item.componentType ?? "Accessory"],
          statusLabel: CATALOG_STATUS_LABELS[item.status ?? "Active"],
          imageUrl: image(item.mainImageUrl),
        })),
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getPendingPage] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

/** Quantos itens cada aba tem (uma consulta de 1 item por aba). Null onde a API falhou. */
export async function getPendingCounts(): Promise<Record<PendingKey, number | null>> {
  const totals = await Promise.all(
    PENDING_TABS.map(async (tab) => {
      const result = await getPendingPage(tab, 1, 1);
      return [tab.key, result.status === "ok" ? result.data.totalCount : null] as const;
    }),
  );

  return Object.fromEntries(totals) as Record<PendingKey, number | null>;
}
