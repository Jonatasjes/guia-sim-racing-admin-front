import { Box, CircleAlert } from "lucide-react";

import { ButtonLink, Skeleton } from "@/components/atoms";
import { Breadcrumb, RefreshButton, StatePanel } from "@/components/molecules";
import { ComparisonEditor } from "@/components/organisms";
import { getComparison } from "@/lib/comparisons/queries";
import { isUuid } from "@/lib/products/compatibility";
import { getProduct } from "@/lib/products/queries";
import { toReviewHtml } from "@/lib/rich-text/format";
import type { ProductRow } from "@/types/product";
import type { ProductDetail } from "@/types/product-detail";

const PRODUCTS = { label: "Produtos", href: "/admin/produtos" };
const NOT_FOUND = { status: "not-found" } as const;

/** Tela de criar (sem comparisonId) e de editar a comparação, aberta a partir de um produto. */
export async function ComparisonWorkspace({ params }: { params: Promise<{ id: string; comparisonId?: string }> }) {
  const { id, comparisonId } = await params;

  const [productResult, comparisonResult] = await Promise.all([
    isUuid(id) ? getProduct(id) : NOT_FOUND,
    comparisonId === undefined ? null : isUuid(comparisonId) ? getComparison(comparisonId) : NOT_FOUND,
  ]);

  const errors = [productResult, comparisonResult].flatMap((result) => (result?.status === "error" ? result.errors : []));

  if (errors.length > 0) {
    return (
      <>
        <Breadcrumb variant="trail" items={[PRODUCTS, "Erro"]} />
        <StatePanel
          icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
          title="Não foi possível carregar a comparação"
          description={[...new Set(errors)].join(" ")}
          actions={<RefreshButton />}
        />
      </>
    );
  }

  const product = productResult.status === "ok" ? productResult.data : null;
  const comparison = comparisonResult?.status === "ok" ? comparisonResult.data : null;

  // Uma comparação que não tem este produto não pertence a esta página.
  if (!product || (comparisonId !== undefined && !comparison?.products.some((item) => item.id === product.id))) {
    return (
      <>
        <Breadcrumb variant="trail" items={[PRODUCTS, "Não encontrado"]} />
        <StatePanel
          icon={<Box aria-hidden strokeWidth={1.75} />}
          title={product ? "Comparação não encontrada" : "Produto não encontrado"}
          description={
            product
              ? "Ela pode ter sido excluída ou não inclui mais este produto."
              : "Este produto não está no catálogo. Ele pode ter sido excluído."
          }
          actions={
            <ButtonLink href={product ? `/admin/produtos/${product.id}#comparacoes` : "/admin/produtos"} variant="secondary">
              {product ? "Voltar ao produto" : "Voltar aos produtos"}
            </ButtonLink>
          }
        />
      </>
    );
  }

  const heading = comparison ? "Editar comparação" : "Nova comparação";

  return (
    <>
      <title>{`${heading} · Guia Sim Racing`}</title>
      <Breadcrumb variant="trail" items={[PRODUCTS, { label: product.name, href: `/admin/produtos/${product.id}` }, heading]} />
      <h1 className="text-3xl font-[650] leading-[1.2] tracking-[-0.055em] max-sm:text-2xl">{heading}</h1>
      <p className="mt-1.5 max-w-[760px] text-sm text-muted">
        A comparação aparece na página de todos os produtos escolhidos. As especificações já vêm das fichas técnicas; use o texto para
        explicar o que muda na prática e para quem é cada um.
      </p>
      <ComparisonEditor
        key={comparison?.id ?? "nova"}
        productId={product.id}
        productType={product.productType}
        comparisonId={comparison?.id ?? null}
        initial={{
          title: comparison?.title ?? "",
          slug: comparison?.slug ?? "",
          summary: comparison?.summary ?? "",
          content: toReviewHtml(comparison?.content),
          youtubeUrl: comparison?.youtubeUrl ?? "",
          status: comparison?.status ?? "Draft",
          products: comparison?.products ?? [toProductRow(product)],
        }}
      />
    </>
  );
}

const toProductRow = (product: ProductDetail): ProductRow => ({
  id: product.id,
  sku: product.sku,
  name: product.name,
  brand: product.brand,
  model: product.model,
  status: product.status,
  isActive: product.isActive,
  productType: product.productType,
  platforms: product.platforms,
  targetLevel: product.targetLevel,
  imageUrl: product.mainImageUrl,
});

export function ComparisonSkeleton() {
  return (
    <div role="status" aria-label="Carregando a comparação">
      <Skeleton className="mb-5 h-5 w-72" />
      <Skeleton className="h-9 w-80 max-w-full" />
      <Skeleton className="mt-6 h-[380px] rounded-xl" />
      <Skeleton className="mt-5 h-[470px] rounded-xl" />
    </div>
  );
}
