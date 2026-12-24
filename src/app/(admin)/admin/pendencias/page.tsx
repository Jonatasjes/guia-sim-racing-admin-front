import { CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Card, Skeleton } from "@/components/atoms";
import { EmptyState, PageHeader, TableSkeleton } from "@/components/molecules";
import { PendingList, PendingTabs } from "@/components/organisms";
import { PENDING_PAGE_SIZE, pendingTabOf, type PendingTab } from "@/lib/catalog/pending";
import { getPendingCounts, getPendingPage } from "@/lib/catalog/pending-queries";
import { env } from "@/lib/config/env";

export const metadata: Metadata = {
  title: "Pendências do catálogo",
  robots: { index: false },
};

type SearchParams = PageProps<"/admin/pendencias">["searchParams"];

export default function PendingPage({ searchParams }: PageProps<"/admin/pendencias">) {
  if (!env.adminEnabled) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Pendências do catálogo"
        description="O que falta completar: produtos sem imagem, sem review, sem nível indicado ou sem preço, preços desatualizados e peças que só existem dentro de kits."
      />
      <Suspense fallback={<WorkspaceSkeleton />}>
        <PendingWorkspace searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function PendingWorkspace({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const tab = pendingTabOf(first(params.aba));
  const pageNumber = Number(first(params.pagina));
  const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;

  const counts = await getPendingCounts();

  return (
    <>
      <PendingTabs active={tab.key} counts={counts} />
      <Card className="mt-[18px]">
        <div className="border-b border-line px-[18px] py-3.5">
          <h2 className="text-base font-[650] tracking-[-0.025em]">{tab.label}</h2>
          <p className="mt-0.5 text-sm text-muted">{tab.description}</p>
        </div>
        <Suspense key={`${tab.key}-${page}`} fallback={<TableSkeleton />}>
          <PendingListLoader tab={tab} page={page} />
        </Suspense>
      </Card>
    </>
  );
}

async function PendingListLoader({ tab, page }: { tab: PendingTab; page: number }) {
  const result = await getPendingPage(tab, page, PENDING_PAGE_SIZE);

  if (result.status === "error") {
    return (
      <EmptyState
        icon={<CircleAlert aria-hidden strokeWidth={1.75} className="text-error" />}
        title="Não foi possível carregar a lista"
        description={result.errors.join(" ")}
      />
    );
  }

  return <PendingList tab={tab.key} itemLabel={tab.kind === "component" ? "Peça" : "Produto"} data={result.data} />;
}

function WorkspaceSkeleton() {
  return (
    <div role="status" aria-label="Carregando as pendências">
      <div className="mt-6 grid grid-cols-3 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-[86px] rounded-xl" />
        ))}
      </div>
      <Card className="mt-[18px]">
        <TableSkeleton />
      </Card>
    </div>
  );
}
