import Link from "next/link";

import { Card, Tag } from "@/components/atoms";
import { ProductThumbnail } from "@/components/molecules";
import { formatPrice } from "@/lib/prices/format";
import { PLATFORM_LABELS, SETUP_STATUS_LABELS } from "@/lib/products/labels";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type { SetupRow } from "@/types/setup";

const MAX_THUMBNAILS = 4;

/** Setups com o total atual e o que falta conferir, com link para editar cada um. */
export function SetupList({ setups }: { setups: SetupRow[] }) {
  return (
    <Card>
      <ul className="divide-y divide-line">
        {setups.map((setup) => (
          <li key={setup.id} className="relative flex items-center gap-4 p-[15px] hover:bg-sub/60 max-sm:flex-col max-sm:items-start max-sm:gap-2.5">
            <span aria-hidden className="flex w-[202px] shrink-0 items-center gap-1.5 max-md:w-auto">
              {setup.products.slice(0, MAX_THUMBNAILS).map((product) => (
                <ProductThumbnail
                  key={product.id}
                  src={product.imageUrl && formatImageLink(product.imageUrl)}
                  alt=""
                  size={46}
                  height={40}
                  fit="contain"
                />
              ))}
              {setup.products.length > MAX_THUMBNAILS && <span className="text-xs text-muted">+{setup.products.length - MAX_THUMBNAILS}</span>}
            </span>
            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/setups/${setup.id}`}
                // O link cobre a linha inteira.
                className="font-semibold after:absolute after:inset-0 hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-muted"
              >
                {setup.title}
              </Link>
              <p className="mt-0.5 text-xs text-muted">
                {setup.platforms.map((platform) => PLATFORM_LABELS[platform]).join(", ") || "Sem plataforma"} ·{" "}
                {setup.products.length === 1 ? "1 produto" : `${setup.products.length} produtos`}
                {setup.options.length > 0 && (setup.options.length === 1 ? " · 1 opcional" : ` · ${setup.options.length} opcionais`)}
              </p>
              {setup.isPending ? (
                <p className="mt-1 text-xs text-warn">Fora do site: um produto foi excluído ou desativado. Ajuste a lista e salve.</p>
              ) : (
                setup.issues.length > 0 && (
                  <p className="mt-1 text-xs text-warn">{setup.issues.length === 1 ? "1 ponto para conferir" : `${setup.issues.length} pontos para conferir`}</p>
                )
              )}
            </div>
            <span className={`text-sm tabular-nums ${setup.totalPrice === null ? "text-muted" : "font-semibold"}`}>
              {setup.totalPrice === null ? "Sem total" : formatPrice(setup.totalPrice)}
            </span>
            <Tag tone={setup.status === "Published" && !setup.isPending ? "success" : "default"}>{SETUP_STATUS_LABELS[setup.status]}</Tag>
          </li>
        ))}
      </ul>
    </Card>
  );
}
