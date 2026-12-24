import { Store } from "lucide-react";
import Link from "next/link";

import { Tag, TextLink } from "@/components/atoms";
import { EmptyState } from "@/components/molecules";
import { formatDate, formatDaysAgo } from "@/lib/prices/format";
import { SELLER_TYPE_LABELS } from "@/lib/prices/labels";
import type { SellerRow } from "@/types/price";

import { SellerButton } from "./seller-button";

/** Lojas com quantos anúncios têm, quantos estão desatualizados e a última coleta. */
export function SellerTable({ sellers }: { sellers: SellerRow[] }) {
  if (sellers.length === 0) {
    return (
      <EmptyState
        icon={<Store aria-hidden strokeWidth={1.75} />}
        title="Nenhuma loja cadastrada"
        description="Cadastre a primeira loja para poder adicionar anúncios aos produtos."
      />
    );
  }

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full border-collapse whitespace-nowrap text-sm">
        <thead>
          <tr className="bg-sub text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-2 [&>th]:py-2.5 [&>th]:font-medium">
            <th className="pl-3.5!">Loja</th>
            <th>Tipo</th>
            <th>Situação</th>
            <th className="text-right">Anúncios</th>
            <th className="text-right">Desatualizados</th>
            <th className="pl-8!">Última coleta</th>
            <th className="pr-3!">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {sellers.map((seller) => (
            <tr key={seller.id} className="hover:bg-background [&:not(:last-child)>td]:border-b [&>td]:border-line [&>td]:px-2 [&>td]:py-2.5">
              <td className="pl-3.5!">
                <span className="block font-semibold">{seller.name}</span>
                {seller.websiteUrl && (
                  <TextLink href={seller.websiteUrl} external className="mt-0.5 text-xs text-muted">
                    {seller.websiteUrl.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}
                  </TextLink>
                )}
              </td>
              <td>{SELLER_TYPE_LABELS[seller.type]}</td>
              <td>{seller.isActive ? <Tag tone="success">Ativa</Tag> : <Tag>Desativada</Tag>}</td>
              <td className="text-right">
                {seller.listingCount > 0 && seller.isActive ? (
                  <Link href={`/admin/precos?loja=${seller.id}`} className="underline underline-offset-[3px] hover:opacity-80">
                    {seller.listingCount}
                  </Link>
                ) : (
                  seller.listingCount
                )}
              </td>
              <td className={`text-right ${seller.outdatedCount > 0 ? "font-semibold text-warn" : "text-muted"}`}>{seller.outdatedCount}</td>
              <td className="pl-8!">
                {seller.lastCollectedAt ? (
                  <>
                    <span className="block">{formatDaysAgo(seller.lastCollectedAt)}</span>
                    <span className="block text-xs text-muted">{formatDate(seller.lastCollectedAt)}</span>
                  </>
                ) : (
                  <span className="text-muted">Nunca</span>
                )}
              </td>
              <td className="pr-3!">
                <div className="flex justify-end">
                  <SellerButton seller={seller} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
