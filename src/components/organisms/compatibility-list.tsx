import Link from "next/link";

import { Disclosure, ProductThumbnail } from "@/components/molecules";
import { isHttpUrl } from "@/lib/products/detail";
import type { CompatibilityGroup, ComponentRef } from "@/types/product-detail";

function PieceName({ piece, currentProductId }: { piece: ComponentRef; currentProductId: string }) {
  // Peça vendida avulsa vira link para o produto dela (menos quando é o próprio produto da página).
  if (piece.productId && piece.productId !== currentProductId) {
    return (
      <Link href={`/admin/produtos/${piece.productId}`} className="font-medium underline underline-offset-[3px]">
        {piece.name}
      </Link>
    );
  }

  return <strong className="font-semibold">{piece.name}</strong>;
}

/** Compatibilidades de uma peça, agrupadas por tipo (volante na base, pedais na base...). */
export function CompatibilityList({
  groups,
  currentProductId,
  defaultOpen,
}: {
  groups: CompatibilityGroup[];
  currentProductId: string;
  defaultOpen: boolean;
}) {
  return groups.map((group) => (
    <Disclosure key={group.label} variant="box" defaultOpen={defaultOpen} title={`${group.label} · ${group.items.length}`}>
      {group.items.map((item) => (
        <div key={item.id} className="flex items-start gap-[11px] pb-0.5 pt-3">
          <ProductThumbnail src={item.other.mainImageUrl} alt="" size={40} height={36} fit="contain" />
          <div className="min-w-0 flex-1 text-[13px] [&>p]:mt-[3px] [&>p]:text-xs [&>p]:text-muted">
            <PieceName piece={item.other} currentProductId={currentProductId} />
            <p>
              {item.connectionMode} · {item.platforms}
            </p>
            {item.required && (
              <p>
                Requer <PieceName piece={item.required} currentProductId={currentProductId} />
              </p>
            )}
            {item.notes && <p>{item.notes}</p>}
            {item.sourceReference && (
              <p>
                Fonte:{" "}
                {isHttpUrl(item.sourceReference) ? (
                  <a href={item.sourceReference} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-[3px]">
                    {new URL(item.sourceReference).hostname.replace(/^www\./, "")} ↗
                  </a>
                ) : (
                  item.sourceReference
                )}
              </p>
            )}
          </div>
        </div>
      ))}
    </Disclosure>
  ));
}
