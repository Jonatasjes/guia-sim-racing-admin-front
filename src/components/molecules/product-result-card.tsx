import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { Tag } from "@/components/atoms";

import { ProductThumbnail } from "./product-thumbnail";

type ProductResultCardProps = {
  href: string;
  name: string;
  sku: string;
  brand: string;
  status: string;
  imageUrl: string | null;
  /** Linha extra, ex.: "Direto / USB · PC". */
  detail?: string;
  /** Melhor preço, já formatado, e onde. Null mostra "Sem preço"; sem valor, o cartão não fala de preço. */
  price?: { value: string; store: string } | null;
};

/** Cartão compacto de produto, com link para o detalhe (grade do teste de compatibilidade). */
export function ProductResultCard({ href, name, sku, brand, status, imageUrl, detail, price }: ProductResultCardProps) {
  return (
    <article className="flex min-w-0 items-center gap-2.5 rounded-[9px] border border-line bg-surface p-[11px] shadow-card">
      <ProductThumbnail src={imageUrl} alt="" size={54} height={50} fit="contain" />
      <div className="min-w-0 flex-1">
        <Link href={href} className="block text-sm font-semibold leading-[1.35] hover:underline">
          {name}
        </Link>
        <p className="mt-0.5 break-all font-mono text-xs text-muted">{sku}</p>
        <p className="mt-1 flex flex-wrap items-center gap-[5px] text-xs text-muted">
          <span>{brand}</span>
          <span aria-hidden>·</span>
          <Tag>{status}</Tag>
        </p>
        {detail && <p className="mt-1 text-xs text-muted">{detail}</p>}
        {price !== undefined && (
          <p className="mt-1.5 text-xs text-muted">
            {price ? (
              <>
                <b className="text-sm font-semibold tabular-nums text-foreground">{price.value}</b> {price.store}
              </>
            ) : (
              "Sem preço"
            )}
          </p>
        )}
      </div>
      <Link href={href} aria-label={`Ver detalhes de ${name}`} className="grid place-items-center p-[3px] text-muted hover:text-foreground">
        <ChevronRight aria-hidden className="size-[15px]" strokeWidth={1.75} />
      </Link>
    </article>
  );
}
