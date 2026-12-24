import { Tag as PriceTag } from "lucide-react";

import { ButtonLink, Tag, Text, TextLink } from "@/components/atoms";
import { DescriptionList, ImageGallery, ProductStatusTags } from "@/components/molecules";
import { PLATFORM_LABELS, PRODUCT_TYPE_LABELS, TARGET_LEVEL_LABELS } from "@/lib/products/labels";
import type { ProductDetail } from "@/types/product-detail";

import { AddImagesButton } from "./add-images-button";
import { DeleteProductButton } from "./delete-product-button";
import { ProductActiveButton } from "./product-active-button";

/** Topo do detalhe: galeria, identificação, dados principais e ações. */
export function ProductHero({ product }: { product: ProductDetail }) {
  return (
    <div className="grid items-start gap-[17px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-7">
      <ImageGallery
        images={product.imageUrls}
        alt={product.name}
        note={product.usesComponentImages && !product.singleComponent ? "Usando as imagens dos componentes" : undefined}
      />

      <div>
        <h1 className="text-3xl font-[650] leading-[1.2] tracking-[-0.055em] max-sm:text-2xl">{product.name}</h1>
        <p className="mt-[5px] font-mono text-sm text-muted">{product.sku}</p>
        <div className="mb-[13px] mt-[9px] flex gap-1.5">
          <Tag>{PRODUCT_TYPE_LABELS[product.productType]}</Tag>
          <ProductStatusTags status={product.status} isActive={product.isActive} />
        </div>

        <DescriptionList
          items={[
            { label: "Marca / modelo", value: `${product.brand} / ${product.model}` },
            { label: "Série", value: product.series ?? "Não informada" },
            {
              label: "Plataformas",
              value: product.platforms.map((platform) => PLATFORM_LABELS[platform]).join(", ") || "Não informado",
            },
            { label: "Conexões", value: product.connections },
            { label: "Peso", value: product.weight },
            { label: "Nível indicado", value: product.targetLevel ? TARGET_LEVEL_LABELS[product.targetLevel] : "Não informado" },
          ]}
        />

        {product.levelNotes && (
          <Text size="xs" muted className="mt-2.5">
            {product.levelNotes}
          </Text>
        )}

        <div className="mt-[15px] flex flex-wrap items-center gap-2">
          <AddImagesButton {...product.imagesTarget} variant="primary" />
          <ButtonLink href={`/admin/precos/${product.id}`} variant="secondary" className="min-h-[37px]">
            <PriceTag aria-hidden strokeWidth={1.75} />
            Preços
          </ButtonLink>
          <ProductActiveButton id={product.id} isActive={product.isActive} />
          <DeleteProductButton id={product.id} name={product.name} />
          {product.url && (
            <TextLink href={product.url} external className="text-sm md:ml-auto">
              Ver anúncio
            </TextLink>
          )}
        </div>
      </div>
    </div>
  );
}
