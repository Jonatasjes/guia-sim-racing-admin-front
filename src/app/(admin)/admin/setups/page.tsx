import { CircleAlert, Layers, Plus } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ButtonLink, Card } from "@/components/atoms";
import { EmptyState, PageHeader, TableSkeleton } from "@/components/molecules";
import { SetupList } from "@/components/organisms";
import { getSetups } from "@/lib/setups/queries";

export const metadata: Metadata = {
  title: "Setups",
  robots: { index: false },
};

export default function SetupsPage() {
  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Setups"
        description="Conjuntos prontos para o visitante comprar. O total é a soma do melhor preço atual de cada produto e define em qual orçamento o setup aparece no site."
        aside={<NewSetupLink />}
      />
      <div className="mt-[27px]">
        <Suspense
          fallback={
            <Card>
              <TableSkeleton rows={4} />
            </Card>
          }
        >
          <Setups />
        </Suspense>
      </div>
    </>
  );
}

function NewSetupLink() {
  return (
    <ButtonLink href="/admin/setups/novo">
      <Plus aria-hidden strokeWidth={1.75} />
      Novo setup
    </ButtonLink>
  );
}

async function Setups() {
  // Os preços mudam o tempo todo: busca sempre na hora, nunca no build.
  await connection();
  const result = await getSetups();

  if (result.status === "error") {
    return (
      <Card>
        <EmptyState
          icon={<CircleAlert aria-hidden strokeWidth={1.75} className="text-error" />}
          title="Não foi possível carregar os setups"
          description={result.errors.join(" ")}
        />
      </Card>
    );
  }

  if (result.data.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<Layers aria-hidden strokeWidth={1.75} />}
          title="Nenhum setup ainda"
          description="Comece por um de entrada, com produtos que já têm preço."
          action={<NewSetupLink />}
        />
      </Card>
    );
  }

  return <SetupList setups={result.data} />;
}
