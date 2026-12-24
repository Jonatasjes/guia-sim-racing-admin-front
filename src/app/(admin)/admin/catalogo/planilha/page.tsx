import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DownloadLink } from "@/components/atoms";
import { PageHeader } from "@/components/molecules";
import { ImportCatalogForm, ImportGuide } from "@/components/organisms";
import { env } from "@/lib/config/env";

export const metadata: Metadata = {
  title: "Planilha do catálogo",
  robots: { index: false },
};

export default function CatalogSpreadsheetPage() {
  if (!env.adminEnabled) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Planilha do catálogo"
        description="Exporte o catálogo atual para editar no Excel e importe a planilha de volta para atualizar. O arquivo precisa conter as abas WheelBases, SteeringWheels, Pedals, Shifters, Handbrakes, Accessories, Products, ProductComponents e Compatibility."
        aside={
          <DownloadLink href="/admin/catalogo/exportar" title="Baixa o catálogo atual no formato desta planilha, para editar e importar de volta">
            Exportar planilha
          </DownloadLink>
        }
      />
      <div className="mt-[27px] grid items-start gap-[22px] lg:grid-cols-[minmax(0,1fr)_330px]">
        <ImportCatalogForm />
        <ImportGuide />
      </div>
    </>
  );
}
