import { CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { Skeleton } from "@/components/atoms";
import { PageHeader, RefreshButton, StatePanel } from "@/components/molecules";
import { CatalogOverview } from "@/components/organisms";
import { getCatalogSummary } from "@/lib/catalog/queries";
import { env } from "@/lib/config/env";

export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false },
};

export default function HomePage() {
  if (!env.adminEnabled) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Painel"
        description="Visão geral do catálogo: quantos produtos existem, como se dividem por tipo e marca, quais estão sem imagem e quando foi a última importação."
      />
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  // Totais mudam a cada importação: busca sempre na hora, nunca no build.
  await connection();
  const result = await getCatalogSummary();

  if (result.status === "error") {
    return (
      <div className="mt-[27px]">
        <StatePanel
          icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
          title="Não foi possível carregar o painel"
          description={result.errors.join(" ")}
          actions={<RefreshButton />}
        />
      </div>
    );
  }

  return <CatalogOverview summary={result.data} />;
}

function OverviewSkeleton() {
  return (
    <div role="status" aria-label="Carregando o painel" className="mt-[27px] grid gap-[18px]">
      <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[118px] rounded-xl" />
        ))}
      </div>
      <div className="grid gap-[18px] lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-[320px] rounded-xl" />
        ))}
      </div>
    </div>
  );
}
