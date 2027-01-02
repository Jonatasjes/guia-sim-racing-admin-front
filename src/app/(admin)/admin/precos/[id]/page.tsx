import { ChartLine, CircleAlert, Scale, Tag as PriceTag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ButtonLink, Card, Heading, Skeleton, TextLink } from "@/components/atoms";
import { Breadcrumb, EmptyState, ErrorAlert, ProductThumbnail, RefreshButton, StatePanel, StatTile } from "@/components/molecules";
import { ImportListingsButton, ListingButton, ListingTable, PriceHistoryChart, type ChartSeries } from "@/components/organisms";
import { HISTORY_PERIODS, historyPeriodOf } from "@/lib/prices/filters";
import { formatPrice, formatShipping, formatSoldBy, INTERNATIONAL_LABEL } from "@/lib/prices/format";
import { getPriceHistory, getProductPrices, getSellers } from "@/lib/prices/queries";
import { isUuid } from "@/lib/products/compatibility";
import type { ListingRow, PriceSeries } from "@/types/price";

export const metadata: Metadata = {
  title: "Preços do produto",
  robots: { index: false },
};

type Props = PageProps<"/admin/precos/[id]">;

const LIST = { label: "Preços", href: "/admin/precos" };
const MAX_SERIES = 8;

const backToList = (
  <ButtonLink href="/admin/precos" variant="secondary">
    Voltar aos preços
  </ButtonLink>
);

export default function ProductPricesPage({ params, searchParams }: Props) {
  return (
    <div className="-mt-[15px]">
      <Suspense fallback={<PricesSkeleton />}>
        <ProductPricesWorkspace params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ProductPricesWorkspace({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { id } = await params;
  const period = (await searchParams).periodo;
  const days = historyPeriodOf(Array.isArray(period) ? period[0] : period);

  const [result, history, sellers] = isUuid(id)
    ? await Promise.all([getProductPrices(id), getPriceHistory(id, days), getSellers()])
    : [{ status: "not-found" } as const, null, null];

  if (result.status === "not-found") {
    return (
      <>
        <Breadcrumb variant="trail" items={[LIST, "Não encontrado"]} />
        <StatePanel
          icon={<PriceTag aria-hidden strokeWidth={1.75} />}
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
        <Breadcrumb variant="trail" items={[LIST, "Erro"]} />
        <StatePanel
          icon={<CircleAlert aria-hidden strokeWidth={1.75} />}
          title="Não foi possível carregar os preços"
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

  const { product, bestPrice, averagePrice, sellerCount, listings } = result.data;
  const activeSellers = sellers?.status === "ok" ? sellers.data.filter((seller) => seller.isActive).map(({ id, name }) => ({ id, name })) : [];

  const bestPriceHint = bestPrice
    ? [
        bestPrice.sellerName,
        formatSoldBy(bestPrice.sellerName, bestPrice.soldBy),
        formatShipping(bestPrice.shippingPrice),
        bestPrice.isInternational && INTERNATIONAL_LABEL,
        bestPrice.note,
      ]
        .filter(Boolean)
        .join(" · ")
    : "Nenhum anúncio válido no momento";

  // Só os anúncios atuais entram na média; as outras lojas aparecem na tabela, mas fora da conta.
  const countedSellers = new Set(listings.filter((listing) => listing.status === "Current").map((listing) => listing.sellerId)).size;
  const averageHint =
    sellerCount === 0
      ? "Nenhuma loja com anúncio ativo"
      : `${countedSellers} de ${sellerCount} ${sellerCount === 1 ? "loja entrou" : "lojas entraram"} na conta`;

  return (
    <>
      <title>{`Preços de ${product.name} · Guia Sim Racing`}</title>
      <Breadcrumb variant="trail" items={[LIST, product.name]} />

      <div className="flex flex-wrap items-center gap-4">
        <ProductThumbnail src={product.imageUrl} alt="" size={64} height={56} fit="contain" />
        <div className="min-w-[220px] flex-1">
          <h1 className="text-3xl font-[650] leading-[1.2] tracking-[-0.055em] max-sm:text-2xl">{product.name}</h1>
          <p className="mt-[5px] flex flex-wrap items-center gap-x-3 text-sm text-muted">
            <span className="font-mono">{product.sku}</span>
            <TextLink href={`/admin/produtos/${product.id}`}>Ver produto</TextLink>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ImportListingsButton productId={product.id} productName={product.name} />
          <ListingButton productId={product.id} productName={product.name} sellers={activeSellers} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 max-sm:grid-cols-1">
        <StatTile
          label="Melhor preço à vista"
          value={bestPrice ? formatPrice(bestPrice.cashPrice) : "—"}
          icon={<PriceTag aria-hidden strokeWidth={1.75} />}
          hint={bestPriceHint}
        />
        <StatTile
          label="Média entre as lojas"
          value={averagePrice === null ? "—" : formatPrice(averagePrice)}
          icon={<Scale aria-hidden strokeWidth={1.75} />}
          hint={averageHint}
        />
      </div>

      <Heading level={2} size="xl" className="mb-3 mt-7 tracking-[-0.04em]">
        Anúncios
      </Heading>
      <Card>
        <ListingTable productId={product.id} productName={product.name} listings={listings} sellers={activeSellers} />
      </Card>

      <div className="mb-3 mt-7 flex flex-wrap items-center justify-between gap-2.5">
        <Heading level={2} size="xl" className="tracking-[-0.04em]">
          Histórico do preço à vista
        </Heading>
        <nav aria-label="Período do gráfico" className="flex gap-[7px]">
          {HISTORY_PERIODS.map((item) => (
            <Link
              key={item.days}
              href={`/admin/precos/${product.id}?periodo=${item.days}`}
              scroll={false}
              replace
              aria-current={item.days === days ? "true" : undefined}
              className={`rounded-[7px] border px-2.5 py-1.5 text-sm ${
                item.days === days
                  ? "border-foreground bg-foreground font-semibold text-background"
                  : "border-line bg-surface text-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      {history?.status === "error" ? (
        <ErrorAlert title="Não foi possível carregar o histórico" messages={history.errors} />
      ) : (
        <PriceHistory history={history?.data ?? []} listings={listings} days={days} />
      )}
    </>
  );
}

function PriceHistory({ history, listings, days }: { history: PriceSeries[]; listings: ListingRow[]; days: number }) {
  if (history.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<ChartLine aria-hidden strokeWidth={1.75} />}
          title="Nenhum preço neste período"
          description="O gráfico aparece quando houver preços lançados."
        />
      </Card>
    );
  }

  // O id segue a ordem de cadastro, então a cor de um anúncio não muda quando outro entra.
  const order = listings.map((listing) => listing.id).sort();
  const names = new Map<string, number>();
  const all: ChartSeries[] = history
    .toSorted((a, b) => order.indexOf(a.listingId) - order.indexOf(b.listingId))
    .map((item) => {
      // Em marketplace, quem vende é o que diferencia um anúncio do outro: "Mercado Livre (Cellfy)".
      const soldBy = item.points.at(-1)?.soldBy ?? null;
      const name = formatSoldBy(item.sellerName, soldBy) ? `${item.sellerName} (${soldBy})` : item.sellerName;
      // O número só entra se o mesmo vendedor tiver mais de um anúncio na loja.
      const repeated = (names.get(name.toLowerCase()) ?? 0) + 1;
      names.set(name.toLowerCase(), repeated);
      return {
        id: item.listingId,
        label: repeated > 1 ? `${name} ${repeated}` : name,
        colorIndex: order.indexOf(item.listingId),
        // O vendedor atual já está no nome; só aparece no preço quando era outro.
        points: item.points.map((point) => ({
          ...point,
          soldBy: point.soldBy && point.soldBy.toLowerCase() !== soldBy?.toLowerCase() ? `vendido por ${point.soldBy}` : null,
        })),
      };
    });
  const series = all.filter((item) => item.colorIndex >= 0 && item.colorIndex < MAX_SERIES);
  const end = new Date().getTime();

  return (
    <Card className="p-[17px]">
      <PriceHistoryChart series={series} start={end - days * 86_400_000} end={end} />
      {all.length > series.length && (
        <p className="mt-2 text-xs text-muted">O gráfico mostra os {MAX_SERIES} primeiros anúncios cadastrados.</p>
      )}
    </Card>
  );
}

function PricesSkeleton() {
  return (
    <div role="status" aria-label="Carregando os preços do produto">
      <Skeleton className="mb-5 h-5 w-64" />
      <Skeleton className="h-[60px] w-[420px] max-w-full rounded-[7px]" />
      <div className="mt-6 grid grid-cols-2 gap-3 max-sm:grid-cols-1">
        <Skeleton className="h-[118px] rounded-xl" />
        <Skeleton className="h-[118px] rounded-xl" />
      </div>
      <Skeleton className="mt-7 h-[220px] rounded-xl" />
      <Skeleton className="mt-7 h-[320px] rounded-xl" />
    </div>
  );
}
