import { CircleAlert, Box } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ButtonLink, Skeleton } from "@/components/atoms";
import { Breadcrumb, RefreshButton, StatePanel } from "@/components/molecules";
import { ReviewEditor } from "@/components/organisms";
import { env } from "@/lib/config/env";
import { isUuid } from "@/lib/products/compatibility";
import { getProduct } from "@/lib/products/queries";
import { toReviewHtml } from "@/lib/rich-text/format";

export const metadata: Metadata = {
  title: "Review do produto",
  robots: { index: false },
};

type Params = PageProps<"/admin/produtos/[id]/review">["params"];

const PRODUCTS = { label: "Produtos", href: "/admin/produtos" };

export default function ReviewPage({ params }: PageProps<"/admin/produtos/[id]/review">) {
  if (!env.adminEnabled) notFound();

  return (
    <div className="-mt-[15px]">
      <Suspense fallback={<EditorSkeleton />}>
        <ReviewWorkspace params={params} />
      </Suspense>
    </div>
  );
}

async function ReviewWorkspace({ params }: { params: Params }) {
  const { id } = await params;
  const result = isUuid(id) ? await getProduct(id) : ({ status: "not-found" } as const);

  if (result.status === "not-found") {
    return (
      <>
        <Breadcrumb variant="trail" items={[PRODUCTS, "Não encontrado"]} />
        <StatePanel
          icon={<Box aria-hidden strokeWidth={1.75} />}
          title="Produto não encontrado"
          description="Este produto não está no catálogo. Ele pode ter sido excluído."
          actions={
            <ButtonLink href="/admin/produtos" variant="secondary">
              Voltar aos produtos
            </ButtonLink>
          }
        />
      </>
    );
  }

  if (result.status === "error") {
    return (
      <>
        <Breadcrumb variant="trail" items={[PRODUCTS, "Erro"]} />
        <StatePanel
          icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
          title="Não foi possível carregar o produto"
          description={result.errors.join(" ")}
          actions={<RefreshButton />}
        />
      </>
    );
  }

  const product = result.data;

  return (
    <>
      <title>{`Review de ${product.name} · Guia Sim Racing`}</title>
      <Breadcrumb variant="trail" items={[PRODUCTS, { label: product.name, href: `/admin/produtos/${product.id}` }, "Review"]} />
      <h1 className="text-3xl font-[650] leading-[1.2] tracking-[-0.055em] max-sm:text-2xl">Review de {product.name}</h1>
      <p className="mt-1.5 max-w-[760px] text-sm text-muted">
        Use Título e Subtítulo para dividir o texto em partes, negrito para destacar e listas para prós e contras. O vídeo do YouTube
        continua sendo cadastrado na página do produto. Se a aba Products da planilha tiver as colunas ReviewContent e YoutubeUrl, a
        próxima importação substitui este texto.
      </p>
      <ReviewEditor productId={product.id} initialHtml={toReviewHtml(product.reviewContent)} />
    </>
  );
}

function EditorSkeleton() {
  return (
    <div role="status" aria-label="Carregando o editor">
      <Skeleton className="mb-5 h-5 w-72" />
      <Skeleton className="h-9 w-96 max-w-full" />
      <Skeleton className="mt-6 h-[470px] rounded-xl" />
    </div>
  );
}
