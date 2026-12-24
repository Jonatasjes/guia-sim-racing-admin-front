import type { ReactNode } from "react";

import { Card, Heading, Tag } from "@/components/atoms";
import { ProductResultCard } from "@/components/molecules";
import { CATALOG_STATUS_LABELS, PRODUCT_TYPE_LABELS } from "@/lib/products/labels";
import type { ComponentPageDetail } from "@/types/component";

import { ComponentCard } from "./component-card";

function Section({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="pt-[26px]">
      <div className="mb-3 flex items-center justify-between gap-2.5">
        <Heading level={2} size="xl" id={`${id}-title`} className="tracking-[-0.04em]">
          {title}
        </Heading>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Ficha técnica com compatibilidades e os produtos que usam a peça. */
export function ComponentSections({ component }: { component: ComponentPageDetail }) {
  const products = component.products;

  return (
    <>
      <Section id="ficha-tecnica" title="Ficha técnica">
        {/* Sem produto atual: toda peça citada vira link (para o produto avulso ou para a peça). */}
        <ComponentCard component={{ ...component, notes: null }} currentProductId="" expanded embedded />
      </Section>

      <Section
        id="produtos"
        title="Produtos com esta peça"
        aside={<Tag>{products.length === 1 ? "1 produto" : `${products.length} produtos`}</Tag>}
      >
        {products.length === 0 ? (
          <Card className="p-5 text-muted">Nenhum produto usa esta peça.</Card>
        ) : (
          <div className="grid grid-cols-3 gap-[9px] max-[950px]:grid-cols-2 max-[620px]:grid-cols-1">
            {products.map((product) => (
              <ProductResultCard
                key={product.id}
                href={`/admin/produtos/${product.id}`}
                name={product.name}
                sku={product.sku}
                brand={PRODUCT_TYPE_LABELS[product.productType]}
                status={CATALOG_STATUS_LABELS[product.status]}
                imageUrl={product.imageUrl}
                detail={product.quantity > 1 ? `${product.quantity} unidades no produto` : undefined}
              />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
