import { Tag, Text, TextLink } from "@/components/atoms";
import { DescriptionList, ImageGallery } from "@/components/molecules";
import { CATALOG_STATUS_LABELS, COMPONENT_TYPE_LABELS } from "@/lib/products/labels";
import type { ComponentPageDetail } from "@/types/component";

import { AddImagesButton } from "./add-images-button";

const specValue = (component: ComponentPageDetail, label: string) =>
  component.specs.find((spec) => spec.label === label)?.value ?? "Não informado";

/** Topo do detalhe do componente: galeria, identificação e ações. */
export function ComponentHero({ component }: { component: ComponentPageDetail }) {
  return (
    <div className="grid items-start gap-[17px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-7">
      <ImageGallery images={component.imageUrls} alt={component.name} />

      <div>
        <h1 className="text-3xl font-[650] leading-[1.2] tracking-[-0.055em] max-sm:text-2xl">{component.name}</h1>
        <p className="mt-[5px] font-mono text-sm text-muted">{component.sku}</p>
        <div className="mb-[13px] mt-[9px] flex gap-1.5">
          <Tag>{COMPONENT_TYPE_LABELS[component.componentType]}</Tag>
          <Tag>{CATALOG_STATUS_LABELS[component.status]}</Tag>
        </div>

        <DescriptionList
          items={[
            { label: "Marca / modelo", value: `${component.brand} / ${component.model}` },
            { label: "Série", value: component.series ?? "Não informada" },
            { label: "Conexão", value: specValue(component, "Conexão") },
            { label: "Peso", value: specValue(component, "Peso") },
          ]}
        />

        {component.notes && (
          <Text muted className="mt-2.5">
            {component.notes}
          </Text>
        )}

        <div className="mt-[15px] flex flex-wrap items-center gap-2">
          <AddImagesButton target="component" id={component.id} name={component.name} currentUrls={component.imageUrls} variant="primary" />
          {component.productId && (
            <TextLink href={`/admin/produtos/${component.productId}`} className="text-sm md:ml-auto">
              Ver produto avulso
            </TextLink>
          )}
        </div>
      </div>
    </div>
  );
}
