import Link from "next/link";

import { Card } from "@/components/atoms";
import {
  DescriptionList,
  Disclosure,
  ProductThumbnail,
} from "@/components/molecules";
import type { ComponentDetail } from "@/types/product-detail";

import { AddImagesButton } from "./add-images-button";
import { CompatibilityList } from "./compatibility-list";

type ComponentCardProps = {
  component: ComponentDetail;
  currentProductId: string;
  /** O primeiro cartão já abre as compatibilidades. */
  expanded?: boolean;
  /**
   * Produto de uma peça só: sem o cabeçalho (repetiria o produto) e sem "Imagens da peça"
   * (a seção Imagens já mostra as mesmas fotos).
   */
  embedded?: boolean;
};

/** Uma peça do produto: identificação, ficha técnica, imagens e compatibilidades. */
export function ComponentCard({
  component,
  currentProductId,
  expanded = false,
  embedded = false,
}: ComponentCardProps) {
  const soldSeparately =
    component.productId && component.productId !== currentProductId;

  return (
    <Card className="mb-3 p-[18px]">
      {!embedded && (
        <div className="flex items-center gap-3 max-md:flex-wrap">
          <ProductThumbnail
            src={component.mainImageUrl}
            alt={component.name}
            size={57}
            height={50}
            fit="contain"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">
              {component.typeLabel} · Quantidade: {component.quantity}
            </p>
            <h3 className="my-px text-base font-[650] tracking-[-0.02em]">
              <Link href={`/admin/componentes/${component.id}`} className="hover:underline">
                {component.name}
              </Link>
            </h3>
            <span className="font-mono text-xs text-muted">
              {component.sku}
            </span>
          </div>
          {soldSeparately && (
            <Link
              href={`/admin/produtos/${component.productId}`}
              className="whitespace-nowrap rounded-[5px] border border-line px-[7px] py-1 text-xs hover:bg-sub"
            >
              Vendido avulso →
            </Link>
          )}
        </div>
      )}

      {!embedded && (
        <p className="mb-3 mt-[15px] text-sm font-semibold">
          Ficha técnica
        </p>
      )}
      <DescriptionList variant="spec" items={component.specs} />
      {component.notes && (
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {component.notes}
        </p>
      )}

      {!embedded && (
        <Disclosure title={`Imagens da peça · ${component.imageUrls.length}`}>
          <div className="mt-2.5 flex flex-wrap items-center gap-[7px]">
            {component.imageUrls.length === 0 && (
              <span className="text-xs text-muted">
                Nenhuma imagem cadastrada.
              </span>
            )}
            {component.imageUrls.map((url, index) => (
              <ProductThumbnail
                key={`${url}-${index}`}
                src={url}
                alt={`${component.name}, imagem ${index + 1}`}
                size={43}
                height={39}
                fit="contain"
              />
            ))}
            <div className="ml-auto">
              <AddImagesButton
                target="component"
                id={component.id}
                name={component.name}
                currentUrls={component.imageUrls}
              />
            </div>
          </div>
        </Disclosure>
      )}

      <Disclosure
        defaultOpen={expanded}
        title={`Compatibilidades · ${component.compatibilityCount}`}
      >
        {component.compatibilityCount === 0 ? (
          <p className="mt-2 text-xs text-muted">
            Nenhuma compatibilidade cadastrada para esta peça.
          </p>
        ) : (
          <CompatibilityList
            groups={component.compatibilityGroups}
            currentProductId={currentProductId}
            defaultOpen={expanded}
          />
        )}
      </Disclosure>
    </Card>
  );
}
