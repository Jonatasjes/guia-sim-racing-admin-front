import { CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Card, Skeleton, buttonClassName } from "@/components/atoms";
import { CompareIllustration, PageHeader, RefreshButton } from "@/components/molecules";
import { CompatibilityResults, CompatibilitySelector, PRODUCT_SEARCH_INPUT_ID } from "@/components/organisms";
import { env } from "@/lib/config/env";
import { compatibilityLinksOf, isUuid } from "@/lib/products/compatibility";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/labels";
import { getCompatibleProducts, getProduct } from "@/lib/products/queries";
import type { ProductDetail } from "@/types/product-detail";

export const metadata: Metadata = {
  title: "Teste de compatibilidade",
  robots: { index: false },
};

type SearchParams = PageProps<"/admin/compatibilidade">["searchParams"];

export default function CompatibilityPage({ searchParams }: PageProps<"/admin/compatibilidade">) {
  if (!env.adminEnabled) notFound();

  return (
    <>
      <PageHeader
        breadcrumb={["Administração"]}
        title="Teste de compatibilidade"
        description="A compatibilidade é calculada pelas peças, nos dois sentidos. Um kit aparece quando alguma peça dele é compatível com uma peça do produto escolhido."
      />
      <Suspense fallback={<Skeleton className="mt-6 h-[122px] rounded-xl" />}>
        <CompatibilityWorkspace searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CompatibilityWorkspace({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).produto;
  const id = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";

  if (!id) {
    return (
      <>
        <CompatibilitySelector status="empty" />
        <StateCard
          illustration={<CompareIllustration />}
          title="Escolha um produto"
          description="Busque um produto acima para consultar as compatibilidades cadastradas para as peças dele."
          action={
            // O label foca o campo de busca do seletor.
            <label htmlFor={PRODUCT_SEARCH_INPUT_ID} className={`${buttonClassName("secondary")} cursor-pointer`}>
              Buscar produto
            </label>
          }
        />
      </>
    );
  }

  const result = isUuid(id) ? await getProduct(id) : ({ status: "not-found" } as const);

  if (result.status === "not-found") return <CompatibilitySelector status="missing" />;

  if (result.status === "error") {
    return (
      <>
        <CompatibilitySelector status="empty" />
        <ErrorCard errors={result.errors} />
      </>
    );
  }

  const product = result.data;

  return (
    <>
      <CompatibilitySelector
        status="selected"
        product={{
          id: product.id,
          name: product.name,
          sku: product.sku,
          brand: product.brand,
          typeLabel: PRODUCT_TYPE_LABELS[product.productType],
          imageUrl: product.mainImageUrl ?? product.imageUrls[0] ?? null,
        }}
      />
      <Suspense key={product.id} fallback={<ResultsSkeleton />}>
        <ResultsLoader product={product} />
      </Suspense>
    </>
  );
}

async function ResultsLoader({ product }: { product: ProductDetail }) {
  const result = await getCompatibleProducts(product.id);

  if (result.status === "not-found") return <CompatibilitySelector status="missing" />;
  if (result.status === "error") return <ErrorCard errors={result.errors} />;

  if (result.data.length === 0) {
    return (
      <StateCard
        illustration={<CompareIllustration />}
        title="Nenhum compatível"
        description="Nenhum produto compatível cadastrado. Confira a aba Compatibility da planilha."
      />
    );
  }

  return <CompatibilityResults productName={product.name} items={result.data} links={compatibilityLinksOf(product)} />;
}

function StateCard({
  illustration,
  title,
  description,
  action,
}: {
  illustration: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="mt-[22px] px-5 py-9 text-center">
      {illustration}
      <h2 className="mb-[5px] mt-2.5 text-xl font-[650] tracking-[-0.025em]">{title}</h2>
      <p className="mx-auto max-w-[490px] text-muted">{description}</p>
      {action && <div className="mt-3.5">{action}</div>}
    </Card>
  );
}

function ErrorCard({ errors }: { errors: string[] }) {
  return (
    <StateCard
      illustration={<CircleAlert aria-hidden className="mx-auto size-[18px] text-error" strokeWidth={1.75} />}
      title="Não foi possível carregar as compatibilidades"
      description={errors.join(" ")}
      action={<RefreshButton />}
    />
  );
}

function ResultsSkeleton() {
  return (
    <div role="status" aria-label="Carregando compatibilidades">
      <div className="mt-7">
        <h2 className="text-2xl font-[650] tracking-[-0.045em]">Carregando compatibilidades…</h2>
        <p className="mt-[3px] text-xs text-muted">Consultando as relações entre as peças.</p>
      </div>
      <div className="mt-3.5 grid grid-cols-3 gap-2.5 max-[620px]:grid-cols-1">
        {Array.from({ length: 9 }, (_, index) => (
          <Skeleton key={index} className="h-[74px] rounded-lg" />
        ))}
      </div>
    </div>
  );
}
