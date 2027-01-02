"use client";

import { ChevronRight, CircleAlert, Tag as PriceTag } from "lucide-react";
import Link from "next/link";

import { Button, Tag } from "@/components/atoms";
import { EmptyState, Pagination, ProductThumbnail } from "@/components/molecules";
import { PRICE_PAGE_SIZE_OPTIONS } from "@/lib/prices/filters";
import { formatDate, formatPrice, formatSoldBy, INTERNATIONAL_LABEL } from "@/lib/prices/format";
import { usePriceFilters } from "@/lib/prices/use-price-filters";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/labels";
import type { PricePage } from "@/types/price";

export type PriceResultsProps = { status: "ok"; data: PricePage } | { status: "error"; errors: string[] };

const none = <span className="text-muted">—</span>;

function SoldBy({ sellerName, soldBy }: { sellerName: string; soldBy: string | null }) {
  const text = formatSoldBy(sellerName, soldBy);
  return text && <span className="ml-auto block max-w-[180px] truncate text-xs text-muted" title={text}>{text}</span>;
}

/** Tabela da visão geral de preços, com paginação e os estados vazios. */
export function PriceResults(props: PriceResultsProps) {
  const { filters, pending, clearFilters, setPage, setPageSize } = usePriceFilters();

  if (props.status === "error") {
    return (
      <EmptyState
        icon={<CircleAlert aria-hidden strokeWidth={1.75} className="text-error" />}
        title="Não foi possível carregar os preços"
        description={props.errors.join(" ")}
      />
    );
  }

  const { data } = props;
  const filtered = Boolean(filters.search || filters.productType || filters.sellerId || filters.situation);

  if (data.items.length === 0) {
    return data.totalCount > 0 ? (
      <EmptyState
        icon={<PriceTag aria-hidden strokeWidth={1.75} />}
        title="Esta página não tem produtos"
        description="A lista ficou menor que o número da página."
        action={
          <Button variant="secondary" onClick={() => setPage(1)}>
            Ir para a primeira página
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<PriceTag aria-hidden strokeWidth={1.75} />}
        title={filtered ? "Nenhum produto encontrado" : "Nenhum produto cadastrado"}
        description={filtered ? "Nenhum produto atende a esses filtros." : "Importe a planilha do catálogo para cadastrar os produtos."}
        action={
          filtered && (
            <Button variant="secondary" onClick={clearFilters}>
              Limpar filtros
            </Button>
          )
        }
      />
    );
  }

  return (
    <>
      <div className={`relative overflow-x-auto transition-opacity ${pending ? "opacity-60" : ""}`}>
        <table className="w-full border-collapse whitespace-nowrap text-sm">
          <thead>
            <tr className="bg-sub text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-2 [&>th]:py-2.5 [&>th]:font-medium">
              <th className="pl-3.5!">Produto</th>
              <th className="text-right">Melhor preço</th>
              <th className="text-right">Média</th>
              <th className="text-right">Lojas</th>
              <th>Atualizado em</th>
              <th>Avisos</th>
              <th className="pr-3!">
                <span className="sr-only">Abrir</span>
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.items.map(({ product, ...pricing }) => (
              <tr key={product.id} className="hover:bg-background [&:not(:last-child)>td]:border-b [&>td]:border-line [&>td]:px-2 [&>td]:py-2.5">
                <td className="pl-3.5!">
                  <div className="flex items-center gap-[9px]">
                    <ProductThumbnail src={product.imageUrl} alt="" fit="contain" />
                    <div>
                      <Link
                        href={`/admin/precos/${product.id}`}
                        className="block min-w-[180px] max-w-[320px] whitespace-normal font-semibold leading-[1.3] hover:underline"
                      >
                        {product.name}
                      </Link>
                      <span className="mt-0.5 block text-xs text-muted">{PRODUCT_TYPE_LABELS[product.productType]}</span>
                    </div>
                  </div>
                </td>
                <td className="text-right">
                  {pricing.bestPrice ? (
                    <>
                      <span className="block font-semibold">{formatPrice(pricing.bestPrice.cashPrice)}</span>
                      <span className="block text-xs text-muted">{pricing.bestPrice.sellerName}</span>
                      <SoldBy sellerName={pricing.bestPrice.sellerName} soldBy={pricing.bestPrice.soldBy} />
                      {pricing.bestPrice.isInternational && <span className="block text-xs text-muted">{INTERNATIONAL_LABEL}</span>}
                      {pricing.bestPrice.note && (
                        <span className="ml-auto block max-w-[180px] truncate text-xs text-muted" title={pricing.bestPrice.note}>
                          {pricing.bestPrice.note}
                        </span>
                      )}
                    </>
                  ) : (
                    none
                  )}
                </td>
                <td className="text-right">{pricing.averagePrice === null ? none : formatPrice(pricing.averagePrice)}</td>
                <td className="text-right">{pricing.sellerCount || none}</td>
                <td>{pricing.lastCollectedAt ? formatDate(pricing.lastCollectedAt) : none}</td>
                <td>
                  <div className="flex gap-1">
                    {pricing.sellerCount === 0 && <Tag>Sem anúncio</Tag>}
                    {pricing.outdatedCount > 0 && (
                      <Tag tone="warn">{pricing.outdatedCount === 1 ? "1 desatualizado" : `${pricing.outdatedCount} desatualizados`}</Tag>
                    )}
                    {pricing.suspiciousCount > 0 && (
                      <Tag tone="warn">{pricing.suspiciousCount === 1 ? "1 suspeito" : `${pricing.suspiciousCount} suspeitos`}</Tag>
                    )}
                  </div>
                </td>
                <td className="pr-3! text-right">
                  <Link
                    href={`/admin/precos/${product.id}`}
                    aria-label={`Ver preços de ${product.name}`}
                    className="inline-grid place-items-center rounded-md p-1 text-muted hover:bg-sub hover:text-foreground"
                  >
                    <ChevronRight aria-hidden className="size-4" strokeWidth={1.75} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        totalCount={data.totalCount}
        pageSizeOptions={PRICE_PAGE_SIZE_OPTIONS}
        disabled={pending}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </>
  );
}
