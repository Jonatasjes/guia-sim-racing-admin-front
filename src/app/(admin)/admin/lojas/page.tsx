import { CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { Card } from "@/components/atoms";
import { EmptyState, PageHeader, TableSkeleton } from "@/components/molecules";
import { SellerButton, SellerTable } from "@/components/organisms";
import { env } from "@/lib/config/env";
import { getSellers } from "@/lib/prices/queries";

export const metadata: Metadata = {
  title: "Lojas",
  robots: { index: false },
};

export default function SellersPage() {
  if (!env.adminEnabled) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Lojas"
        description="As lojas e os marketplaces de onde vêm os preços, com quantos anúncios cada uma tem e quando foi a última coleta."
        aside={<SellerButton />}
      />
      <Card className="mt-[27px]">
        <Suspense fallback={<TableSkeleton rows={4} />}>
          <Sellers />
        </Suspense>
      </Card>
    </>
  );
}

async function Sellers() {
  // A situação da coleta muda o tempo todo: busca sempre na hora, nunca no build.
  await connection();
  const result = await getSellers();

  if (result.status === "error") {
    return (
      <EmptyState
        icon={<CircleAlert aria-hidden strokeWidth={1.75} className="text-error" />}
        title="Não foi possível carregar as lojas"
        description={result.errors.join(" ")}
      />
    );
  }

  return <SellerTable sellers={result.data} />;
}
