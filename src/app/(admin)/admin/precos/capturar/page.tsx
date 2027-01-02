import { Bookmark, CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { ButtonLink, Card, Skeleton } from "@/components/atoms";
import { PageHeader, RefreshButton, StatePanel } from "@/components/molecules";
import { CaptureForm } from "@/components/organisms";
import { CAPTURE_PATH, CHOSEN_PARAM, findListing, findSamePage, findSeller, parseCapture, REVIEW_PATH } from "@/lib/prices/capture";
import { getActiveListings, getProductNames, getProductPrices, getSellers } from "@/lib/prices/queries";

export const metadata: Metadata = {
  title: "Salvar anúncio",
  robots: { index: false },
};

type Props = PageProps<"/admin/precos/capturar">;

/** Aonde o favorito leva: recebe pela URL o que ele leu na página da loja. */
export default function CapturePage({ searchParams }: Props) {
  return (
    <>
      <PageHeader
        breadcrumb={["Administração", "Preços"]}
        title="Salvar anúncio"
        description="Confira o que o favorito leu na loja. Nada é gravado antes de você salvar."
      />
      <div className="mt-[27px]">
        <Suspense fallback={<Skeleton className="h-[420px] rounded-xl" />}>
          <CaptureWorkspace searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function CaptureWorkspace({ searchParams }: Pick<Props, "searchParams">) {
  const params = await searchParams;
  const get = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const capture = parseCapture(get);

  if (!capture) {
    return (
      <StatePanel
        icon={<Bookmark aria-hidden strokeWidth={1.75} />}
        title="Nenhum anúncio recebido"
        description="Abra o anúncio na loja e clique no favorito dela."
        actions={
          <ButtonLink href={REVIEW_PATH} variant="secondary">
            Ver anúncios para conferir
          </ButtonLink>
        }
      />
    );
  }

  const [listings, sellers] = await Promise.all([getActiveListings(), getSellers()]);
  if (listings.status === "error") return <LoadError errors={listings.errors} />;
  if (sellers.status === "error") return <LoadError errors={sellers.errors} />;

  const listing = findListing(listings.data, capture);
  const prices = listing && (await getProductPrices(listing.productId));
  if (prices?.status === "error") return <LoadError errors={prices.errors} />;

  // A mesma leitura, já com o anúncio escolhido.
  const chooseHref = (listingId: string) => {
    const query = new URLSearchParams(Object.keys(params).map((key) => [key, get(key) ?? ""]));
    query.set(CHOSEN_PARAM, listingId);
    return `${CAPTURE_PATH}?${query}`;
  };
  const samePage = listing ? [] : findSamePage(listings.data, capture.url);
  // Em loja própria não há vendedor: o que diferencia os anúncios da mesma página é o produto do catálogo.
  const productNames = samePage.some(({ price }) => !price?.soldBy) ? await getProductNames() : null;
  const names = productNames?.status === "ok" ? productNames.data : null;
  const activeSellers = sellers.data.filter((seller) => seller.isActive);

  return (
    // overflow-visible: a lista de sugestões passa da borda do cartão.
    <Card className="overflow-visible! p-[23px]">
      <CaptureForm
        key={JSON.stringify(capture)}
        capture={capture}
        sellers={activeSellers.map(({ id, name, type }) => ({ id, name, type }))}
        sellerId={findSeller(activeSellers, capture.url)?.id ?? null}
        existing={listing && prices?.status === "ok" ? { listing, product: { id: listing.productId, name: prices.data.product.name } } : null}
        samePage={samePage.map(({ id, productId, price }) => ({ id, label: price?.soldBy || names?.get(productId) || "Anúncio", cashPrice: price?.cashPrice ?? null, href: chooseHref(id) }))}
      />
    </Card>
  );
}

function LoadError({ errors }: { errors: string[] }) {
  return (
    <StatePanel
      icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
      title="Não foi possível carregar os anúncios"
      description={errors.join(" ")}
      actions={<RefreshButton />}
    />
  );
}
