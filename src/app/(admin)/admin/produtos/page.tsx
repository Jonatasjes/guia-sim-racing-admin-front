import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Card, CountBadge, Skeleton } from "@/components/atoms";
import { PageHeader, TableSkeleton } from "@/components/molecules";
import {
  ActiveFilterBar,
  ProductFiltersPanel,
  ProductResults,
  ProductSearchBar,
  type ProductResultsProps,
} from "@/components/organisms";
import { SidebarLayout } from "@/components/templates";
import { env } from "@/lib/config/env";
import { parsePagination, parseProductFilters, toSearchParams, validateRanges } from "@/lib/products/filters";
import { getCatalogTotal, getProductBrands, getProducts } from "@/lib/products/queries";
import type { ProductFilters } from "@/types/product";

export const metadata: Metadata = {
  title: "Produtos",
  robots: { index: false },
};

type SearchParams = PageProps<"/admin/produtos">["searchParams"];

export default function ProductsPage({ searchParams }: PageProps<"/admin/produtos">) {
  if (!env.adminEnabled) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Produtos"
        description="Consulte e confira os produtos do catálogo importado."
        aside={
          <Suspense fallback={null}>
            <CatalogTotal />
          </Suspense>
        }
      />
      <Suspense fallback={<WorkspaceSkeleton />}>
        <ProductsWorkspace searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** Total do catálogo inteiro, ao lado do título. */
async function CatalogTotal() {
  const total = await getCatalogTotal();
  if (total === null) return null;

  return <CountBadge>{total === 1 ? "1 produto" : `${total} produtos`}</CountBadge>;
}

async function ProductsWorkspace({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const get = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };

  const filters = parseProductFilters(get);
  // Nome do produto excluído na página de detalhe (?excluido=...), para o aviso de sucesso.
  const deletedName = get("excluido");
  const { page, pageSize } = parsePagination(get);
  const brands = await getProductBrands();

  return (
    <>
      <div className="mt-6">
        <ProductSearchBar />
      </div>
      <SidebarLayout sidebar={<ProductFiltersPanel brands={brands} />}>
        <ActiveFilterBar />
        <Card className="overflow-visible">
          {/* A chave muda a cada busca: o esqueleto aparece enquanto a nova página carrega. */}
          <Suspense key={toSearchParams(filters, page, pageSize).toString()} fallback={<TableSkeleton />}>
            <ProductResultsLoader filters={filters} page={page} pageSize={pageSize} deletedName={deletedName} />
          </Suspense>
        </Card>
      </SidebarLayout>
    </>
  );
}

async function ProductResultsLoader({
  filters,
  page,
  pageSize,
  deletedName,
}: {
  filters: ProductFilters;
  page: number;
  pageSize: number;
  deletedName?: string;
}) {
  // Faixas inválidas na URL não chegam a ir para a API.
  if (Object.keys(validateRanges(filters)).length > 0) {
    return <ProductResults status="invalid-filters" />;
  }

  const result = await getProducts(filters, page, pageSize);
  const props: ProductResultsProps =
    result.status === "ok" ? { status: "ok", data: result.data, deletedName } : { status: "error", errors: result.errors };

  return <ProductResults {...props} />;
}

function WorkspaceSkeleton() {
  return (
    <>
      <Skeleton className="mt-6 h-11 rounded-[9px]" />
      <SidebarLayout sidebar={<Skeleton className="h-[420px] rounded-xl" />}>
        <Skeleton className="mb-3 h-[27px] w-40" />
        <Card>
          <TableSkeleton />
        </Card>
      </SidebarLayout>
    </>
  );
}
