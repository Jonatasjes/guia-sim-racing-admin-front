import { CircleCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { Card } from "@/components/atoms";
import { formatPrice } from "@/lib/prices/format";
import type { SetupProduct, SetupRow } from "@/types/setup";

/** Como o setup foi salvo: o preço de cada produto, o total e o que vale conferir. */
export function SetupCheckup({ setup }: { setup: SetupRow }) {
  return (
    <Card className="mt-6 grid gap-6 p-[18px] md:grid-cols-2">
      <div>
        <h2 className="mb-2.5 text-sm font-semibold">Preço agora</h2>
        <PriceList products={setup.products} />
        <p className="mt-2.5 flex items-baseline justify-between gap-4 border-t border-line pt-2.5 text-sm font-semibold">
          <span>Total à vista, sem frete</span>
          <span className="tabular-nums">{setup.totalPrice === null ? "Incompleto" : formatPrice(setup.totalPrice)}</span>
        </p>
        {setup.options.length > 0 && (
          <>
            <h3 className="mb-1.5 mt-4 text-xs font-semibold text-muted">Opcionais, fora do total</h3>
            <PriceList products={setup.options.map((option) => option.product)} />
          </>
        )}
      </div>
      <div>
        <h2 className="mb-2.5 text-sm font-semibold">Conferência</h2>
        {setup.isPending && (
          <p className="mb-2 text-sm text-warn">Fora do site: um produto foi excluído ou desativado. Ajuste a lista e salve de novo.</p>
        )}
        {setup.issues.length === 0 ? (
          <p className="flex gap-2 text-sm text-muted">
            <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={1.75} />
            As peças têm compatibilidade cadastrada e todos os produtos têm preço.
          </p>
        ) : (
          <>
            <ul className="grid gap-2 text-sm">
              {setup.issues.map((issue) => (
                <li key={issue.message} className="flex gap-2">
                  <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warn" strokeWidth={1.75} />
                  <span>
                    {issue.message}{" "}
                    {issue.link && (
                      <Link href={issue.link.href} className="whitespace-nowrap underline underline-offset-[3px]">
                        {issue.link.label}
                      </Link>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-xs text-muted">São avisos, não bloqueiam a publicação: o catálogo pode não ter uma compatibilidade que existe.</p>
          </>
        )}
      </div>
    </Card>
  );
}

/** Produtos com o preço atual; o nome leva aos anúncios dele. */
function PriceList({ products }: { products: SetupProduct[] }) {
  return (
    <ul className="grid gap-1.5 text-sm">
      {products.map((product) => (
        <li key={product.id} className="flex items-baseline justify-between gap-4">
          <Link href={`/admin/precos/${product.id}`} className="min-w-0 text-muted hover:text-foreground hover:underline">
            {product.name}
          </Link>
          <span className="shrink-0 tabular-nums">{product.price === null ? "Sem preço" : formatPrice(product.price)}</span>
        </li>
      ))}
    </ul>
  );
}
