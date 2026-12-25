import type { Metadata } from "next";
import { Suspense } from "react";


import { ComparisonSkeleton, ComparisonWorkspace } from "../workspace";

export const metadata: Metadata = {
  title: "Editar comparação",
  robots: { index: false },
};

export default function EditComparisonPage({ params }: PageProps<"/admin/produtos/[id]/comparacoes/[comparisonId]">) {
  return (
    <div className="-mt-[15px]">
      <Suspense fallback={<ComparisonSkeleton />}>
        <ComparisonWorkspace params={params} />
      </Suspense>
    </div>
  );
}
