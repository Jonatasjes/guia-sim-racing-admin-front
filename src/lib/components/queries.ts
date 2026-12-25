import "server-only";

import { unstable_rethrow } from "next/navigation";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { env } from "@/lib/config/env";
import { toComponent } from "@/lib/products/detail";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type { ComponentFilters, ComponentPage, ComponentPageDetail } from "@/types/component";

type Result<T> = { status: "ok"; data: T } | { status: "error"; errors: string[] };

const pieceName = (brand?: string | null, model?: string | null) => [brand, model].filter(Boolean).join(" ");

/** Uma página da listagem de componentes. */
export async function getComponents(filters: ComponentFilters, page: number, pageSize: number): Promise<Result<ComponentPage>> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/components", {
      params: {
        query: {
          page,
          pageSize,
          ...(filters.search ? { search: filters.search } : {}),
          ...(filters.componentType ? { componentType: filters.componentType } : {}),
        },
      },
    });
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return {
      status: "ok",
      data: {
        page: data.page ?? page,
        pageSize: data.pageSize ?? pageSize,
        totalCount: data.totalCount ?? 0,
        items: (data.items ?? []).map((item) => ({
          id: item.id ?? "",
          productId: item.productId ?? null,
          sku: item.sku ?? "",
          name: pieceName(item.brand, item.model),
          componentType: item.componentType ?? "Accessory",
          status: item.status ?? "Active",
          mainImageUrl: item.mainImageUrl ? formatImageLink(item.mainImageUrl) : null,
          imageCount: item.imageCount ?? 0,
          productCount: item.productCount ?? 0,
          compatibilityCount: item.compatibilityCount ?? 0,
        })),
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getComponents] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

export type ComponentResult = { status: "ok"; data: ComponentPageDetail } | { status: "not-found" } | { status: "error"; errors: string[] };

/** A peça com ficha técnica, imagens, compatibilidades e os produtos que a contêm. */
export async function getComponent(id: string): Promise<ComponentResult> {
  try {
    const { data, error, response } = await adminApi.GET("/api/v1/components/{id}", { params: { path: { id } } });

    if (response.status === 404) return { status: "not-found" };
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return {
      status: "ok",
      data: {
        ...toComponent(data),
        brand: data.brand ?? "",
        model: data.model ?? "",
        series: data.series ?? null,
        status: data.status ?? "Active",
        componentType: data.componentType ?? "Accessory",
        products: (data.products ?? []).map((product) => ({
          id: product.id ?? "",
          sku: product.sku ?? "",
          name: product.name ?? "",
          productType: product.productType ?? "Kit",
          status: product.status ?? "Active",
          quantity: product.quantity ?? 1,
          imageUrl: product.imageUrl ? formatImageLink(product.imageUrl) : null,
        })),
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getComponent] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}
