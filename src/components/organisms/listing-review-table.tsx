import { CircleCheck, ExternalLink } from "lucide-react";
import Link from "next/link";

import { buttonClassName, Tag } from "@/components/atoms";
import { EmptyState } from "@/components/molecules";
import { toReviewUrl } from "@/lib/prices/capture";
import { formatDate, formatDaysAgo, formatPrice, formatSoldBy } from "@/lib/prices/format";
import { LISTING_STATUS_LABELS, LISTING_STATUS_TONES } from "@/lib/prices/labels";
import type { ActiveListing } from "@/types/price";

type ListingReviewTableProps = { listings: (ActiveListing & { productName: string })[] };

/** Anúncios para abrir na loja e conferir com o favorito. */
export function ListingReviewTable({ listings }: ListingReviewTableProps) {
  if (listings.length === 0) {
    return (
      <EmptyState
        icon={<CircleCheck aria-hidden strokeWidth={1.75} />}
        title="Nenhum anúncio para conferir"
        description="Os anúncios voltam para esta lista quando estiverem perto de ficar desatualizados."
      />
    );
  }

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full border-collapse whitespace-nowrap text-sm">
        <thead>
          <tr className="bg-sub text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-2 [&>th]:py-2.5 [&>th]:font-medium">
            <th className="pl-3.5!">Produto</th>
            <th>Loja</th>
            <th className="text-right">Preço salvo</th>
            <th className="pl-8!">Última conferência</th>
            <th>Situação</th>
            <th className="pr-3!">
              <span className="sr-only">Abrir na loja</span>
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {listings.map((listing) => (
            <tr key={listing.id} className="hover:bg-background [&:not(:last-child)>td]:border-b [&>td]:border-line [&>td]:px-2 [&>td]:py-2.5">
              <td className="pl-3.5!">
                <Link
                  href={`/admin/precos/${listing.productId}`}
                  className="block min-w-[180px] max-w-[320px] whitespace-normal font-semibold leading-[1.3] hover:underline"
                >
                  {listing.productName}
                </Link>
              </td>
              <td>
                <span className="block">{listing.sellerName}</span>
                <span className="block text-xs text-muted">{formatSoldBy(listing.sellerName, listing.price?.soldBy ?? null)}</span>
              </td>
              <td className="text-right">{listing.price ? formatPrice(listing.price.cashPrice) : <span className="text-muted">—</span>}</td>
              <td className="pl-8!">
                {listing.price ? (
                  <>
                    <span className="block">{formatDaysAgo(listing.price.collectedAt)}</span>
                    <span className="block text-xs text-muted">{formatDate(listing.price.collectedAt)}</span>
                  </>
                ) : (
                  <span className="text-muted">Nunca</span>
                )}
              </td>
              <td>
                <Tag tone={LISTING_STATUS_TONES[listing.status]}>{LISTING_STATUS_LABELS[listing.status]}</Tag>
              </td>
              <td className="pr-3! text-right">
                {/* Sempre o link do produto: abrir o de afiliado geraria cliques falsos. */}
                <a
                  href={toReviewUrl(listing)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir o anúncio de ${listing.productName} em ${listing.sellerName}`}
                  className={buttonClassName("secondary")}
                >
                  Abrir
                  <ExternalLink aria-hidden strokeWidth={1.75} />
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
