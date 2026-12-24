import { CircleAlert, Puzzle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ButtonLink, Skeleton } from "@/components/atoms";
import { Breadcrumb, RefreshButton, StatePanel } from "@/components/molecules";
import { ComponentHero, ComponentSections } from "@/components/organisms";
import { getComponent } from "@/lib/components/queries";
import { env } from "@/lib/config/env";
import { isUuid } from "@/lib/products/compatibility";

export const metadata: Metadata = {
  title: "Detalhes do componente",
  robots: { index: false },
};

type Params = PageProps<"/admin/componentes/[id]">["params"];

const LIST = { label: "Componentes", href: "/admin/componentes" };

const backToList = (
  <ButtonLink href="/admin/componentes" variant="secondary">
    Voltar aos componentes
  </ButtonLink>
);

export default function ComponentDetailPage({ params }: PageProps<"/admin/componentes/[id]">) {
  if (!env.adminEnabled) notFound();

  return (
    <div className="-mt-[15px]">
      <Suspense fallback={<DetailSkeleton />}>
        <ComponentDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ComponentDetail({ params }: { params: Params }) {
  const { id } = await params;
  const result = isUuid(id) ? await getComponent(id) : ({ status: "not-found" } as const);

  if (result.status === "not-found") {
    return (
      <>
        <Breadcrumb variant="trail" items={[LIST, "Não encontrado"]} />
        <StatePanel
          icon={<Puzzle aria-hidden strokeWidth={1.75} />}
          title="Componente não encontrado"
          description="Esta peça não está no catálogo."
          actions={backToList}
        />
      </>
    );
  }

  if (result.status === "error") {
    return (
      <>
        <Breadcrumb variant="trail" items={[LIST, "Erro"]} />
        <StatePanel
          icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
          title="Não foi possível carregar o componente"
          description={result.errors.join(" ")}
          actions={
            <>
              <RefreshButton />
              {backToList}
            </>
          }
        />
      </>
    );
  }

  const component = result.data;

  return (
    <>
      <title>{`${component.name} · Guia Sim Racing`}</title>
      <Breadcrumb variant="trail" items={[LIST, component.name]} />
      <ComponentHero component={component} />
      <ComponentSections component={component} />
    </>
  );
}

function DetailSkeleton() {
  return (
    <div role="status" aria-label="Carregando o componente">
      <Skeleton className="mb-5 h-5 w-64" />
      <div className="grid gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <Skeleton className="h-[290px] rounded-[11px]" />
        <div className="grid gap-[18px]">
          <Skeleton className="h-[34px] rounded-[7px]" />
          <Skeleton className="h-[150px] rounded-[7px]" />
        </div>
      </div>
      <Skeleton className="mt-6 h-40 rounded-xl" />
    </div>
  );
}
