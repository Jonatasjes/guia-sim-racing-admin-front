import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { env } from "@/lib/config/env";

import { ComparisonSkeleton, ComparisonWorkspace } from "../workspace";

export const metadata: Metadata = {
  title: "Editar comparação",
  robots: { index: false },
};

export default function EditComparisonPage({ params }: PageProps<"/admin/produtos/[id]/comparacoes/[comparisonId]">) {
  if (!env.adminEnabled) notFound();

  return (
    <div className="-mt-[15px]">
      <Suspense fallback={<ComparisonSkeleton />}>
        <ComparisonWorkspace params={params} />
      </Suspense>
    </div>
  );
}
