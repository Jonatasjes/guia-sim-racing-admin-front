import "server-only";

import { unstable_rethrow } from "next/navigation";

import { adminApi } from "@/lib/api/admin-client";
import { getErrorMessages, UNREACHABLE_API_MESSAGE } from "@/lib/api/errors";
import { env } from "@/lib/config/env";
import { toRow } from "@/lib/products/queries";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type {
  ActiveListing,
  ApiListing,
  ApiProductPricing,
  ListingRow,
  PriceFilters,
  PricePage,
  PriceSeries,
  PriceSummary,
  ProductPrices,
  ProductPricing,
  SellerRow,
} from "@/types/price";

type Result<T> = { status: "ok"; data: T } | { status: "error"; errors: string[] };
type FoundResult<T> = Result<T> | { status: "not-found" };

function toPricing(item: ApiProductPricing): ProductPricing {
  const product = toRow(item.product ?? {});

  return {
    product: { ...product, imageUrl: product.imageUrl && formatImageLink(product.imageUrl) },
    bestPrice: item.bestPrice
      ? {
          sellerName: item.bestPrice.sellerName ?? "",
          soldBy: item.bestPrice.soldBy ?? null,
          isInternational: item.bestPrice.isInternational ?? false,
          note: item.bestPrice.note ?? null,
          url: item.bestPrice.url ?? "",
          cashPrice: item.bestPrice.cashPrice ?? 0,
          shippingPrice: item.bestPrice.shippingPrice ?? null,
        }
      : null,
    averagePrice: item.averagePrice ?? null,
    sellerCount: item.sellerCount ?? 0,
    lastCollectedAt: item.lastCollectedAt ?? null,
    outdatedCount: item.outdatedCount ?? 0,
    suspiciousCount: item.suspiciousCount ?? 0,
  };
}

function toListing(item: ApiListing): ListingRow {
  return {
    id: item.id ?? "",
    sellerId: item.sellerId ?? "",
    sellerName: item.sellerName ?? "",
    sellerType: item.sellerType ?? "Store",
    url: item.url ?? "",
    affiliateUrl: item.affiliateUrl ?? "",
    sellerProductCode: item.sellerProductCode ?? "",
    isActive: item.isActive ?? true,
    status: item.status ?? "NoPrice",
    lastError: item.lastError ?? null,
    price: item.latestPrice
      ? {
          collectedAt: item.latestPrice.collectedAt ?? "",
          cashPrice: item.latestPrice.cashPrice ?? 0,
          installmentPrice: item.latestPrice.installmentPrice ?? null,
          installmentCount: item.latestPrice.installmentCount ?? null,
          shippingPrice: item.latestPrice.shippingPrice ?? null,
          inStock: item.latestPrice.inStock ?? true,
          soldBy: item.latestPrice.soldBy ?? null,
          isInternational: item.latestPrice.isInternational ?? false,
          note: item.latestPrice.note ?? null,
        }
      : null,
  };
}

/** Totais para os cartões da visão geral. */
export async function getPriceSummary(): Promise<Result<PriceSummary>> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/prices/summary");
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return {
      status: "ok",
      data: {
        productsWithPrice: data.productsWithPrice ?? 0,
        productsWithoutListings: data.productsWithoutListings ?? 0,
        outdatedListings: data.outdatedListings ?? 0,
        suspiciousListings: data.suspiciousListings ?? 0,
        lastCollectedAt: data.lastCollectedAt ?? null,
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getPriceSummary] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

/** Uma página da visão geral: os produtos com melhor preço, média e avisos. */
export async function getPrices(
  filters: PriceFilters,
  page: number,
  pageSize: number,
  onlyActive = false,
): Promise<Result<PricePage>> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/prices", {
      params: {
        query: {
          page,
          pageSize,
          ...(onlyActive ? { IsActive: true } : {}),
          ...(filters.search ? { Search: filters.search } : {}),
          ...(filters.productType ? { ProductType: filters.productType } : {}),
          ...(filters.sellerId ? { SellerId: filters.sellerId } : {}),
          ...(filters.situation === "com-preco" ? { HasPrice: true } : {}),
          ...(filters.situation === "sem-preco" ? { HasPrice: false } : {}),
          ...(filters.situation === "desatualizados" ? { HasOutdated: true } : {}),
          ...(filters.situation === "suspeitos" ? { HasSuspicious: true } : {}),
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
        items: (data.items ?? []).map(toPricing),
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getPrices] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

/** Preços do produto, com todos os anúncios. */
export async function getProductPrices(productId: string): Promise<FoundResult<ProductPrices>> {
  try {
    const { data, error, response } = await adminApi.GET("/api/v1/products/{id}/prices", { params: { path: { id: productId } } });

    if (response.status === 404) return { status: "not-found" };
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return { status: "ok", data: { ...toPricing(data), listings: (data.listings ?? []).map(toListing) } };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getProductPrices] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

/** Anúncios ativos de todas as lojas ativas, de todos os produtos. */
export async function getActiveListings(): Promise<Result<ActiveListing[]>> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/listings");
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return { status: "ok", data: data.map((item) => ({ ...toListing(item), productId: item.productId ?? "" })) };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getActiveListings] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

// Teto de segurança: 10 páginas de 100 produtos.
const PRODUCT_NAMES_MAX_PAGES = 10;

/** Nome de cada produto, pelo id: a lista de anúncios só traz o id. */
export async function getProductNames(): Promise<Result<Map<string, string>>> {
  const names = new Map<string, string>();

  for (let page = 1; page <= PRODUCT_NAMES_MAX_PAGES; page++) {
    const result = await getPrices({ search: "", productType: null, sellerId: null, situation: null }, page, 100);
    if (result.status === "error") return result;

    result.data.items.forEach(({ product }) => names.set(product.id, product.name));
    if (result.data.items.length === 0 || page * result.data.pageSize >= result.data.totalCount) break;
  }

  return { status: "ok", data: names };
}

/** Histórico de preços do produto nos últimos dias, uma série por anúncio. */
export async function getPriceHistory(productId: string, days: number): Promise<Result<PriceSeries[]>> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/products/{id}/prices/history", {
      params: { path: { id: productId }, query: { days } },
    });
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return {
      status: "ok",
      data: data.map((series) => ({
        listingId: series.listingId ?? "",
        sellerName: series.sellerName ?? "",
        points: (series.prices ?? []).map((price) => ({
          id: price.id ?? "",
          collectedAt: price.collectedAt ?? "",
          cashPrice: price.cashPrice ?? 0,
          inStock: price.inStock ?? true,
          soldBy: price.soldBy ?? null,
        })),
      })),
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getPriceHistory] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

/** Quem já vendeu no marketplace, do mais usado para o menos usado. */
export async function getSoldByNames(sellerId: string): Promise<Result<string[]>> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/sellers/{id}/sold-by", { params: { path: { id: sellerId } } });
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return { status: "ok", data };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getSoldByNames] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}

/** Todas as lojas, em ordem alfabética, com a situação da coleta. */
export async function getSellers(): Promise<Result<SellerRow[]>> {
  try {
    const { data, error } = await adminApi.GET("/api/v1/sellers");
    if (error || !data) return { status: "error", errors: getErrorMessages(error) };

    return {
      status: "ok",
      data: data.map((seller) => ({
        id: seller.id ?? "",
        name: seller.name ?? "",
        websiteUrl: seller.websiteUrl ?? "",
        type: seller.type ?? "Store",
        isActive: seller.isActive ?? true,
        listingCount: seller.listingCount ?? 0,
        outdatedCount: seller.outdatedCount ?? 0,
        lastCollectedAt: seller.lastCollectedAt ?? null,
      })),
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[getSellers] Falha ao chamar a API em ${env.apiUrl}`, error);
    return { status: "error", errors: [UNREACHABLE_API_MESSAGE] };
  }
}
