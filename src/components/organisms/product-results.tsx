"use client";

import { Box, CircleAlert, Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { deleteProduct } from "@/actions/delete-product";
import { Alert, Button, Tag } from "@/components/atoms";
import { ActionMenu, Dialog, EmptyState, ErrorAlert, Pagination, ProductStatusTags, ProductThumbnail } from "@/components/molecules";
import { PAGE_SIZE_OPTIONS } from "@/lib/products/filters";
import { PLATFORM_LABELS, PRODUCT_TYPE_LABELS, TARGET_LEVEL_LABELS } from "@/lib/products/labels";
import { useProductFilters } from "@/lib/products/use-product-filters";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type { ProductPage, ProductRow } from "@/types/product";

export type ProductResultsProps =
  /** `deletedName`: produto excluído na página de detalhe, para mostrar o aviso ao voltar. */
  | { status: "ok"; data: ProductPage; deletedName?: string }
  | { status: "error"; errors: string[] }
  /** As faixas técnicas da URL não fazem sentido (ex.: mínimo maior que o máximo). */
  | { status: "invalid-filters" };

const platformsOf = (row: ProductRow) => row.platforms.map((platform) => PLATFORM_LABELS[platform]).join(", ") || "—";

/** Resultado da listagem: tabela com ações por produto, estados vazios e paginação. */
export function ProductResults(props: ProductResultsProps) {
  const router = useRouter();
  const { pending, clearFilters, setPage, setPageSize } = useProductFilters();
  const [toDelete, setToDelete] = useState<ProductRow | null>(null);
  const [deleteErrors, setDeleteErrors] = useState<string[]>([]);
  const [deletedName, setDeletedName] = useState<string | null>(props.status === "ok" ? (props.deletedName ?? null) : null);
  const [deleting, startDelete] = useTransition();

  const clearButton = (
    <Button variant="secondary" onClick={clearFilters}>
      Limpar filtros
    </Button>
  );

  function closeDelete() {
    setToDelete(null);
    setDeleteErrors([]);
  }

  function confirmDelete() {
    if (!toDelete) return;
    const product = toDelete;

    startDelete(async () => {
      const result = await deleteProduct(product.id, product.name);

      if (result.status === "error") {
        setDeleteErrors(result.errors);
        return;
      }

      setDeletedName(result.name);
      closeDelete();
    });
  }

  if (props.status === "invalid-filters") {
    return (
      <EmptyState
        icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
        title="Verifique os filtros"
        description="Corrija os valores das faixas técnicas para continuar."
        action={clearButton}
      />
    );
  }

  if (props.status === "error") {
    return (
      <div className="p-4">
        <ErrorAlert title="Não foi possível carregar os produtos" messages={props.errors} />
      </div>
    );
  }

  const { data } = props;

  return (
    <>
      {deletedName && (
        <div className="border-b border-line p-3.5">
          <Alert tone="success" title="Produto excluído" description={`${deletedName} foi excluído.`} />
        </div>
      )}

      {data.items.length === 0 ? (
        data.totalCount > 0 ? (
          <EmptyState
            icon={<Box aria-hidden strokeWidth={1.75} />}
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
            icon={<Box aria-hidden strokeWidth={1.75} />}
            title="Nenhum produto encontrado com esses filtros"
            description="Experimente ajustar a busca ou os filtros."
            action={clearButton}
          />
        )
      ) : (
        <div className={`overflow-x-auto rounded-t-xl transition-opacity ${pending ? "opacity-60" : ""}`}>
          <table className="w-full border-collapse whitespace-nowrap text-xs">
            <thead>
              <tr className="bg-sub text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-2 [&>th]:py-2.5 [&>th]:font-medium">
                <th className="pl-3.5!">Produto</th>
                <th>Marca / modelo</th>
                <th>Tipo</th>
                <th>Plataformas</th>
                <th>Nível</th>
                <th>Status</th>
                <th className="pr-3!">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((row) => (
                <tr key={row.id} className="hover:bg-background [&:not(:last-child)>td]:border-b [&>td]:border-line [&>td]:px-2 [&>td]:py-2.5">
                  <td className="pl-3.5!">
                    <div className="flex items-center gap-[9px]">
                      <ProductThumbnail src={row.imageUrl && formatImageLink(row.imageUrl)} alt={row.name} />
                      <div>
                        <Link
                          href={`/admin/produtos/${row.id}`}
                          className="block max-w-[190px] whitespace-normal text-sm font-semibold leading-[1.3] hover:underline"
                        >
                          {row.name}
                        </Link>
                        <span className="mt-0.5 block font-mono text-xs text-muted">{row.sku}</span>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[90px] whitespace-normal">
                    {row.brand}
                    <span className="mt-0.5 block font-mono text-xs text-muted">{row.model}</span>
                  </td>
                  <td>
                    <Tag>{PRODUCT_TYPE_LABELS[row.productType]}</Tag>
                  </td>
                  <td className="font-mono">{platformsOf(row)}</td>
                  <td className="max-w-[105px] whitespace-normal">{row.targetLevel ? TARGET_LEVEL_LABELS[row.targetLevel] : "—"}</td>
                  <td>
                    <div className="flex gap-1">
                      <ProductStatusTags status={row.status} isActive={row.isActive} />
                    </div>
                  </td>
                  <td className="pr-3! text-right">
                    <ActionMenu
                      label={`Ações de ${row.name}`}
                      items={[
                        { label: "Ver detalhes", icon: <Eye aria-hidden strokeWidth={1.75} />, onSelect: () => router.push(`/admin/produtos/${row.id}`) },
                        { label: "Excluir", icon: <Trash2 aria-hidden strokeWidth={1.75} />, danger: true, onSelect: () => setToDelete(row) },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        totalCount={data.totalCount}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        disabled={pending}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />

      <Dialog
        open={toDelete !== null}
        title={`Excluir ${toDelete?.name ?? ""}?`}
        onClose={() => !deleting && closeDelete()}
        actions={
          <>
            <Button variant="secondary" disabled={deleting} onClick={closeDelete}>
              Cancelar
            </Button>
            <Button variant="danger" disabled={deleting} onClick={confirmDelete}>
              {deleting ? "Excluindo…" : "Excluir"}
            </Button>
          </>
        }
      >
        <p>
          Os componentes e as compatibilidades continuam no catálogo, mas os anúncios e o histórico de preços do produto são
          apagados. Se o produto ainda estiver na planilha, a próxima importação vai criá-lo de novo.
        </p>
        {deleteErrors.length > 0 && (
          <div className="mt-3">
            <ErrorAlert title="Não foi possível excluir" messages={deleteErrors} />
          </div>
        )}
      </Dialog>
    </>
  );
}
