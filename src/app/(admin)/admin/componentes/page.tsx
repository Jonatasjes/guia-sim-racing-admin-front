import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Card, Skeleton } from "@/components/atoms";
import { PageHeader, TableSkeleton } from "@/components/molecules";
import { ComponentFilters, ComponentResults, type ComponentResultsProps } from "@/components/organisms";
import { parseComponentFilters, parseComponentPagination, toComponentSearchParams } from "@/lib/components/filters";
import { getComponents } from "@/lib/components/queries";
import { env } from "@/lib/config/env";
import type { ComponentFilters as Filters } from "@/types/component";

export const metadata: Metadata = {
  title: "Componentes",
  robots: { index: false },
};

type SearchParams = PageProps<"/admin/componentes">["searchParams"];

export default function ComponentsPage({ searchParams }: PageProps<"/admin/componentes">) {
  if (!env.adminEnabled) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Componentes"
        description="As peças do catálogo (bases, volantes, pedais, câmbios...), com as imagens e onde cada uma é usada."
      />
      <Suspense fallback={<WorkspaceSkeleton />}>
        <ComponentsWorkspace searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ComponentsWorkspace({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const get = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const filters = parseComponentFilters(get);
  const { page, pageSize } = parseComponentPagination(get);

  return (
    <>
      <ComponentFilters />
      <Card className="mt-[18px]">
        {/* A chave muda a cada busca: o esqueleto aparece enquanto a nova página carrega. */}
        <Suspense key={toComponentSearchParams(filters, page, pageSize).toString()} fallback={<TableSkeleton />}>
          <ComponentResultsLoader filters={filters} page={page} pageSize={pageSize} />
        </Suspense>
      </Card>
    </>
  );
}

async function ComponentResultsLoader({ filters, page, pageSize }: { filters: Filters; page: number; pageSize: number }) {
  const result = await getComponents(filters, page, pageSize);
  const props: ComponentResultsProps =
    result.status === "ok" ? { status: "ok", data: result.data } : { status: "error", errors: result.errors };

  return <ComponentResults {...props} />;
}

function WorkspaceSkeleton() {
  return (
    <>
      <Skeleton className="mt-6 h-11 rounded-[9px]" />
      <Skeleton className="mt-3 h-[34px] w-[520px] max-w-full rounded-[7px]" />
      <Card className="mt-[18px]">
        <TableSkeleton />
      </Card>
    </>
  );
}
