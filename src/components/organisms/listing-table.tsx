"use client";

import { Eye, EyeOff, Store } from "lucide-react";
import { useState, useTransition } from "react";

import { confirmPrice } from "@/actions/confirm-price";
import { saveListing } from "@/actions/save-listing";
import { IconButton, Tag, TextLink } from "@/components/atoms";
import { EmptyState, ErrorAlert } from "@/components/molecules";
import { formatDate, formatPrice, formatShipping, formatSoldBy, INTERNATIONAL_LABEL } from "@/lib/prices/format";
import { LISTING_STATUS_LABELS, LISTING_STATUS_TONES } from "@/lib/prices/labels";
import type { ListingRow, PriceActionState } from "@/types/price";

import { AddPriceButton } from "./add-price-button";
import { ListingButton } from "./listing-button";

type ListingTableProps = {
  productId: string;
  productName: string;
  listings: ListingRow[];
  sellers: { id: string; name: string }[];
};

/** Anúncios do produto, um por linha, com as ações de cada um. */
export function ListingTable({ productId, productName, listings, sellers }: ListingTableProps) {
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<PriceActionState>) {
    startTransition(async () => {
      const result = await action();
      setErrors(result.status === "error" ? result.errors : []);
    });
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        icon={<Store aria-hidden strokeWidth={1.75} />}
        title="Nenhum anúncio cadastrado"
        description="Cadastre o link do produto numa loja e depois lance o preço."
      />
    );
  }

  return (
    <>
      {errors.length > 0 && (
        <div className="p-3.5">
          <ErrorAlert title="Não foi possível concluir" messages={errors} />
        </div>
      )}
      <div className={`relative overflow-x-auto transition-opacity ${pending ? "opacity-60" : ""}`}>
        <table className="w-full border-collapse whitespace-nowrap text-sm">
          <thead>
            <tr className="bg-sub text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-2 [&>th]:py-2.5 [&>th]:font-medium">
              <th className="pl-3.5!">Loja</th>
              <th className="text-right">À vista</th>
              <th className="text-right">Parcelado</th>
              <th>Situação</th>
              <th>Coletado em</th>
              <th className="pr-3!">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {listings.map((listing) => {
              const { price } = listing;
              const soldBy = price && formatSoldBy(listing.sellerName, price.soldBy);

              return (
                <tr key={listing.id} className="hover:bg-background [&:not(:last-child)>td]:border-b [&>td]:border-line [&>td]:px-2 [&>td]:py-2.5">
                  <td className="pl-3.5!">
                    <TextLink href={listing.url} external className="font-semibold">
                      {listing.sellerName}
                    </TextLink>
                    {soldBy && <span className="mt-0.5 block max-w-[220px] whitespace-normal text-xs text-muted">{soldBy}</span>}
                    {listing.affiliateUrl && <span className="mt-0.5 block text-xs text-muted">Com link de afiliado</span>}
                    {listing.sellerProductCode && <span className="mt-0.5 block font-mono text-xs text-muted">{listing.sellerProductCode}</span>}
                  </td>
                  <td className="text-right">
                    {price ? (
                      <>
                        <span className="block font-semibold">{formatPrice(price.cashPrice)}</span>
                        <span className="block text-xs text-muted">{formatShipping(price.shippingPrice)}</span>
                        {price.isInternational && <span className="block text-xs text-muted">{INTERNATIONAL_LABEL}</span>}
                        {price.note && <span className="ml-auto block max-w-[220px] whitespace-normal break-words text-xs text-muted">{price.note}</span>}
                      </>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="text-right">
                    {price?.installmentPrice && price.installmentCount ? (
                      <>
                        <span className="block">{formatPrice(price.installmentPrice)}</span>
                        <span className="block text-xs text-muted">
                          {price.installmentCount}x de {formatPrice(price.installmentPrice / price.installmentCount)}
                        </span>
                      </>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <Tag tone={LISTING_STATUS_TONES[listing.status]}>
                        {listing.status === "Inactive" && listing.isActive ? "Loja desativada" : LISTING_STATUS_LABELS[listing.status]}
                      </Tag>
                      {/* A situação só mostra o motivo principal; a falta de estoque não pode se perder. */}
                      {price && !price.inStock && listing.status !== "OutOfStock" && <Tag>Sem estoque</Tag>}
                      {listing.status === "Suspicious" && (
                        <button
                          type="button"
                          disabled={pending}
                          title="O preço está muito abaixo dos outros. Se estiver certo, confirme para ele entrar no melhor preço e na média."
                          onClick={() => run(() => confirmPrice(listing.id))}
                          className="text-xs font-medium underline underline-offset-[3px] hover:opacity-80 disabled:opacity-50"
                        >
                          Confirmar preço
                        </button>
                      )}
                    </div>
                    {listing.lastError && <p className="mt-1 max-w-[240px] whitespace-normal text-xs text-warn">Erro na coleta: {listing.lastError}</p>}
                  </td>
                  <td>{price ? formatDate(price.collectedAt) : <span className="text-muted">—</span>}</td>
                  <td className="pr-3!">
                    <div className="flex items-center justify-end gap-1">
                      {listing.status !== "Inactive" && (
                        <AddPriceButton
                          listingId={listing.id}
                          sellerId={listing.sellerId}
                          sellerName={listing.sellerName}
                          isMarketplace={listing.sellerType === "Marketplace"}
                          lastSoldBy={price?.soldBy ?? null}
                          lastIsInternational={price?.isInternational ?? false}
                          lastNote={price?.note ?? null}
                        />
                      )}
                      <ListingButton productId={productId} productName={productName} sellers={sellers} listing={listing} />
                      <IconButton
                        label={`${listing.isActive ? "Desativar" : "Reativar"} anúncio de ${listing.sellerName}`}
                        disabled={pending}
                        onClick={() => run(() => saveListing(productId, listing.id, { ...toInput(listing), isActive: !listing.isActive }))}
                      >
                        {listing.isActive ? <EyeOff aria-hidden strokeWidth={1.75} /> : <Eye aria-hidden strokeWidth={1.75} />}
                      </IconButton>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

const toInput = ({ sellerId, url, affiliateUrl, sellerProductCode }: ListingRow) => ({ sellerId, url, affiliateUrl, sellerProductCode });
