import { CircleAlert, Layers } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { ButtonLink, Skeleton } from "@/components/atoms";
import { Breadcrumb, RefreshButton, StatePanel } from "@/components/molecules";
import { SetupCheckup, SetupEditor } from "@/components/organisms";
import { isUuid } from "@/lib/products/compatibility";
import { toReviewHtml } from "@/lib/rich-text/format";
import { getSetup } from "@/lib/setups/queries";

export const metadata: Metadata = {
  title: "Editar setup",
  robots: { index: false },
};

const SETUPS = { label: "Setups", href: "/admin/setups" };

export default function EditSetupPage({ params }: PageProps<"/admin/setups/[id]">) {
  return (
    <div className="-mt-[15px]">
      <Suspense fallback={<SetupSkeleton />}>
        <EditSetup params={params} />
      </Suspense>
    </div>
  );
}

async function EditSetup({ params }: Pick<PageProps<"/admin/setups/[id]">, "params">) {
  const { id } = await params;
  const result = isUuid(id) ? await getSetup(id) : ({ status: "not-found" } as const);

  if (result.status === "error") {
    return (
      <>
        <Breadcrumb variant="trail" items={[SETUPS, "Erro"]} />
        <StatePanel
          icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
          title="Não foi possível carregar o setup"
          description={result.errors.join(" ")}
          actions={<RefreshButton />}
        />
      </>
    );
  }

  if (result.status === "not-found") {
    return (
      <>
        <Breadcrumb variant="trail" items={[SETUPS, "Não encontrado"]} />
        <StatePanel
          icon={<Layers aria-hidden strokeWidth={1.75} />}
          title="Setup não encontrado"
          description="Ele pode ter sido excluído."
          actions={
            <ButtonLink href={SETUPS.href} variant="secondary">
              Voltar aos setups
            </ButtonLink>
          }
        />
      </>
    );
  }

  const setup = result.data;

  return (
    <>
      <Breadcrumb variant="trail" items={[SETUPS, setup.title]} />
      <h1 className="text-3xl font-[650] leading-[1.2] tracking-[-0.055em] max-sm:text-2xl">Editar setup</h1>
      <SetupCheckup setup={setup} />
      <SetupEditor
        // Depois de salvar, o formulário recomeça com o que ficou gravado.
        key={setup.updatedAt}
        setupId={setup.id}
        initial={{
          title: setup.title,
          slug: setup.slug,
          summary: setup.summary ?? "",
          content: toReviewHtml(setup.content),
          status: setup.status,
          platforms: setup.platforms,
          products: setup.products,
          options: setup.options,
        }}
      />
    </>
  );
}

function SetupSkeleton() {
  return (
    <div role="status" aria-label="Carregando o setup">
      <Skeleton className="mb-5 h-5 w-72" />
      <Skeleton className="h-9 w-80 max-w-full" />
      <Skeleton className="mt-6 h-[160px] rounded-xl" />
      <Skeleton className="mt-5 h-[470px] rounded-xl" />
    </div>
  );
}
