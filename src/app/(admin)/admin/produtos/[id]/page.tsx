import { Box, CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ButtonLink, Skeleton } from "@/components/atoms";
import { Breadcrumb, RefreshButton, StatePanel } from "@/components/molecules";
import { ProductHero, ProductSections } from "@/components/organisms";
import { env } from "@/lib/config/env";
import { getProductComparisons } from "@/lib/comparisons/queries";
import { getProduct } from "@/lib/products/queries";

export const metadata: Metadata = {
  title: "Detalhes do produto",
  robots: { index: false },
};

type Params = PageProps<"/admin/produtos/[id]">["params"];

const backToList = (
  <ButtonLink href="/admin/produtos" variant="secondary">
    Voltar aos produtos
  </ButtonLink>
);

export default function ProductDetailPage({ params }: PageProps<"/admin/produtos/[id]">) {
  if (!env.adminEnabled) notFound();

  return (
    <div className="-mt-[15px]">
      <Suspense fallback={<DetailSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDetail({ params }: { params: Params }) {
  const { id } = await params;
  const [result, comparisons] = await Promise.all([getProduct(id), getProductComparisons(id)]);

  if (result.status === "not-found") {
    return (
      <>
        <Breadcrumb variant="trail" items={[{ label: "Produtos", href: "/admin/produtos" }, "Não encontrado"]} />
        <StatePanel
          icon={<Box aria-hidden strokeWidth={1.75} />}
          title="Produto não encontrado"
          description="Este produto não está no catálogo. Ele pode ter sido excluído."
          actions={backToList}
        />
      </>
    );
  }

  if (result.status === "error") {
    return (
      <>
        <Breadcrumb variant="trail" items={[{ label: "Produtos", href: "/admin/produtos" }, "Erro"]} />
        <StatePanel
          icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
          title="Não foi possível carregar o produto"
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

  const product = result.data;

  return (
    <>
      <title>{`${product.name} · Guia Sim Racing`}</title>
      <Breadcrumb variant="trail" items={[{ label: "Produtos", href: "/admin/produtos" }, product.name]} />
      <ProductHero product={product} />
      <ProductSections product={product} comparisons={comparisons} />
    </>
  );
}

function DetailSkeleton() {
  return (
    <div role="status" aria-label="Carregando o produto">
      <Skeleton className="mb-5 h-5 w-64" />
      <div className="grid gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <Skeleton className="h-[290px] rounded-[11px]" />
        <div className="grid gap-[18px]">
          <Skeleton className="h-[34px] rounded-[7px]" />
          <Skeleton className="h-[180px] rounded-[7px]" />
        </div>
      </div>
      <Skeleton className="mt-6 h-40 rounded-xl" />
    </div>
  );
}
