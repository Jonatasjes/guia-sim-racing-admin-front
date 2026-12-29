import type { Metadata } from "next";
import { Suspense } from "react";

import { ButtonLink, Card, Skeleton } from "@/components/atoms";
import { ErrorAlert, PageHeader, TableSkeleton } from "@/components/molecules";
import { PriceFilters, PriceResults, PriceSummary, type PriceResultsProps } from "@/components/organisms";
import { REVIEW_PATH } from "@/lib/prices/capture";
import { parsePriceFilters, parsePricePagination, toPriceSearchParams } from "@/lib/prices/filters";
import { getPrices, getPriceSummary, getSellers } from "@/lib/prices/queries";
import type { PriceFilters as Filters } from "@/types/price";

export const metadata: Metadata = {
  title: "Preços",
  robots: { index: false },
};

type SearchParams = PageProps<"/admin/precos">["searchParams"];

export default function PricesPage({ searchParams }: PageProps<"/admin/precos">) {
  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Preços"
        description="O melhor preço à vista de cada produto e a média entre as lojas. Só contam anúncios ativos, em estoque, atualizados e sem suspeita."
        aside={
          <ButtonLink href={REVIEW_PATH} variant="secondary">
            Conferir anúncios
          </ButtonLink>
        }
      />
      <Suspense fallback={<WorkspaceSkeleton />}>
        <PricesWorkspace searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function PricesWorkspace({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const get = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const filters = parsePriceFilters(get);
  const { page, pageSize } = parsePricePagination(get);
  const [summary, sellers] = await Promise.all([getPriceSummary(), getSellers()]);

  return (
    <>
      {summary.status === "ok" ? (
        <PriceSummary summary={summary.data} />
      ) : (
        <div className="mt-[27px]">
          <ErrorAlert title="Não foi possível carregar os totais" messages={summary.errors} />
        </div>
      )}
      <PriceFilters sellers={sellers.status === "ok" ? sellers.data.filter((seller) => seller.isActive) : []} />
      <Card className="mt-[18px]">
        {/* A chave muda a cada busca: o esqueleto aparece enquanto a nova página carrega. */}
        <Suspense key={toPriceSearchParams(filters, page, pageSize).toString()} fallback={<TableSkeleton />}>
          <PriceResultsLoader filters={filters} page={page} pageSize={pageSize} />
        </Suspense>
      </Card>
    </>
  );
}

async function PriceResultsLoader({ filters, page, pageSize }: { filters: Filters; page: number; pageSize: number }) {
  const result = await getPrices(filters, page, pageSize);
  const props: PriceResultsProps =
    result.status === "ok" ? { status: "ok", data: result.data } : { status: "error", errors: result.errors };

  return <PriceResults {...props} />;
}

function WorkspaceSkeleton() {
  return (
    <div role="status" aria-label="Carregando os preços">
      <div className="mt-[27px] grid grid-cols-5 gap-3 max-lg:grid-cols-3 max-sm:grid-cols-2">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-[118px] rounded-xl" />
        ))}
      </div>
      <Skeleton className="mt-[18px] h-11 rounded-[9px]" />
      <Skeleton className="mt-3 h-[34px] w-[520px] max-w-full rounded-[7px]" />
      <Card className="mt-[18px]">
        <TableSkeleton />
      </Card>
    </div>
  );
}
