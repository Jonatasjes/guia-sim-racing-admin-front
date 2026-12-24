"use client";

import { ChevronRight, CircleAlert, Puzzle } from "lucide-react";
import Link from "next/link";

import { Button, Tag } from "@/components/atoms";
import { EmptyState, Pagination, ProductThumbnail } from "@/components/molecules";
import { COMPONENT_PAGE_SIZE_OPTIONS } from "@/lib/components/filters";
import { useComponentFilters } from "@/lib/components/use-component-filters";
import { CATALOG_STATUS_LABELS, COMPONENT_TYPE_LABELS } from "@/lib/products/labels";
import type { ComponentPage } from "@/types/component";

export type ComponentResultsProps = { status: "ok"; data: ComponentPage } | { status: "error"; errors: string[] };

/** Tabela de componentes com paginação e os estados vazios. */
export function ComponentResults(props: ComponentResultsProps) {
  const { filters, pending, clearFilters, setPage, setPageSize } = useComponentFilters();

  if (props.status === "error") {
    return (
      <EmptyState
        icon={<CircleAlert aria-hidden strokeWidth={1.75} className="text-error" />}
        title="Não foi possível carregar os componentes"
        description={props.errors.join(" ")}
      />
    );
  }

  const { data } = props;
  const filtered = Boolean(filters.search || filters.componentType);

  if (data.items.length === 0) {
    return data.totalCount > 0 ? (
      <EmptyState
        icon={<Puzzle aria-hidden strokeWidth={1.75} />}
        title="Esta página não tem componentes"
        description="A lista ficou menor que o número da página."
        action={
          <Button variant="secondary" onClick={() => setPage(1)}>
            Ir para a primeira página
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<Puzzle aria-hidden strokeWidth={1.75} />}
        title={filtered ? "Nenhum componente encontrado" : "Nenhum componente cadastrado"}
        description={filtered ? "Experimente outra busca ou outro tipo." : "Importe a planilha do catálogo para cadastrar as peças."}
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

  const count = (value: number) => <span className={value === 0 ? "text-muted" : ""}>{value}</span>;

  return (
    <>
      <div className={`overflow-x-auto rounded-t-xl transition-opacity ${pending ? "opacity-60" : ""}`}>
        <table className="w-full border-collapse whitespace-nowrap text-xs">
          <thead>
            <tr className="bg-sub text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-2 [&>th]:py-2.5 [&>th]:font-medium">
              <th className="pl-3.5!">Componente</th>
              <th>Tipo</th>
              <th>Status</th>
              <th className="text-right">Imagens</th>
              <th className="text-right">Produtos</th>
              <th className="text-right">Compatibilidades</th>
              <th className="pr-3!">
                <span className="sr-only">Abrir</span>
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.items.map((row) => (
              <tr key={row.id} className="hover:bg-background [&:not(:last-child)>td]:border-b [&>td]:border-line [&>td]:px-2 [&>td]:py-2.5">
                <td className="pl-3.5!">
                  <div className="flex items-center gap-[9px]">
                    <ProductThumbnail src={row.mainImageUrl} alt={row.name} fit="contain" />
                    <div>
                      <Link
                        href={`/admin/componentes/${row.id}`}
                        className="block max-w-[260px] whitespace-normal text-sm font-semibold leading-[1.3] hover:underline"
                      >
                        {row.name}
                      </Link>
                      <span className="mt-0.5 block font-mono text-xs text-muted">{row.sku}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <Tag>{COMPONENT_TYPE_LABELS[row.componentType]}</Tag>
                </td>
                <td>
                  <Tag>{CATALOG_STATUS_LABELS[row.status]}</Tag>
                </td>
                <td className="text-right">{row.imageCount === 0 ? <span className="text-warn">0</span> : row.imageCount}</td>
                <td className="text-right">{count(row.productCount)}</td>
                <td className="text-right">{count(row.compatibilityCount)}</td>
                <td className="pr-3! text-right">
                  <Link
                    href={`/admin/componentes/${row.id}`}
                    aria-label={`Ver detalhes de ${row.name}`}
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
        pageSizeOptions={COMPONENT_PAGE_SIZE_OPTIONS}
        disabled={pending}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </>
  );
}
