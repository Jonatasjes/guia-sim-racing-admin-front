import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/molecules";
import { ImportCatalogForm, ImportGuide } from "@/components/organisms";
import { env } from "@/lib/config/env";

export const metadata: Metadata = {
  title: "Importar catálogo",
  robots: { index: false },
};

export default function ImportCatalogPage() {
  if (!env.adminEnabled) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Importar catálogo"
        description="Envie a planilha Excel do catálogo. O arquivo precisa conter as abas WheelBases, SteeringWheels, Pedals, Shifters, Handbrakes, Accessories, Products, ProductComponents e Compatibility."
      />
      <div className="mt-[27px] grid items-start gap-[22px] lg:grid-cols-[minmax(0,1fr)_330px]">
        <ImportCatalogForm />
        <ImportGuide />
      </div>
    </>
  );
}
