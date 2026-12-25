import { Plus, Scale } from "lucide-react";
import Link from "next/link";

import { ButtonLink, Card, Tag } from "@/components/atoms";
import { ErrorAlert, ProductThumbnail } from "@/components/molecules";
import type { ComparisonListResult } from "@/lib/comparisons/queries";
import { COMPARISON_STATUS_LABELS } from "@/lib/products/labels";
import { formatImageLink } from "@/lib/utils/format-image-link";

const MAX_THUMBNAILS = 4;

export function NewComparisonLink({ productId }: { productId: string }) {
  return (
    <ButtonLink href={`/admin/produtos/${productId}/comparacoes/nova`} variant="secondary">
      <Plus aria-hidden strokeWidth={1.75} />
      Nova comparação
    </ButtonLink>
  );
}

/** Comparações em que o produto aparece, com link para editar cada uma. */
export function ComparisonList({ productId, result }: { productId: string; result: ComparisonListResult }) {
  if (result.status === "error") {
    return <ErrorAlert title="Não foi possível carregar as comparações" messages={result.errors} />;
  }

  if (result.data.length === 0) {
    return (
      <Card className="flex items-center gap-[9px] p-5 text-muted">
        <Scale aria-hidden className="size-[18px]" strokeWidth={1.75} />
        Sem comparações
      </Card>
    );
  }

  return (
    <Card>
      <ul className="divide-y divide-line">
        {result.data.map((comparison) => (
          <li key={comparison.id} className="relative flex items-center gap-4 p-[15px] hover:bg-sub/60 max-sm:flex-col max-sm:items-start max-sm:gap-2.5">
            <span aria-hidden className="flex shrink-0 items-center gap-1.5">
              {comparison.products.slice(0, MAX_THUMBNAILS).map((product) => (
                <ProductThumbnail
                  key={product.id}
                  src={product.imageUrl && formatImageLink(product.imageUrl)}
                  alt=""
                  size={46}
                  height={40}
                  fit="contain"
                />
              ))}
              {comparison.products.length > MAX_THUMBNAILS && (
                <span className="text-xs text-muted">+{comparison.products.length - MAX_THUMBNAILS}</span>
              )}
            </span>
            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/produtos/${productId}/comparacoes/${comparison.id}`}
                // O link cobre a linha inteira.
                className="font-semibold after:absolute after:inset-0 hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-muted"
              >
                {comparison.title}
              </Link>
              <p className="mt-0.5 text-xs text-muted">{comparison.products.map((product) => product.name).join(" · ")}</p>
              {comparison.isPending && (
                <p className="mt-1 text-xs text-warn">
                  {comparison.products.filter((product) => product.isActive).length < 2
                    ? "Pendente: precisa de pelo menos 2 produtos ativos para aparecer no site."
                    : "Pendente: os produtos são de tipos diferentes, então não aparece no site."}
                </p>
              )}
            </div>
            <Tag>{COMPARISON_STATUS_LABELS[comparison.status]}</Tag>
          </li>
        ))}
      </ul>
    </Card>
  );
}
