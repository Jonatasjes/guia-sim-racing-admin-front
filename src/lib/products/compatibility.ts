import type { ProductType } from "@/types/product";
import type { ProductDetail } from "@/types/product-detail";

/** Ordem e nome (plural) dos grupos de resultados no teste de compatibilidade. */
export const COMPATIBILITY_RESULT_GROUPS: { type: ProductType; label: string }[] = [
  { type: "WheelBase", label: "Bases" },
  { type: "SteeringWheel", label: "Volantes" },
  { type: "Pedal", label: "Pedais" },
  { type: "Shifter", label: "Câmbios" },
  { type: "Handbrake", label: "Freios de mão" },
  { type: "Accessory", label: "Acessórios" },
  { type: "Cockpit", label: "Cockpits" },
  { type: "Seat", label: "Bancos" },
  { type: "MonitorStand", label: "Suportes de monitor" },
  { type: "Kit", label: "Kits" },
];

/** Como cada produto avulso se conecta ao produto escolhido: modos de conexão e plataformas. */
export type CompatibilityLinks = Record<string, { modes: string[]; platforms: string[] }>;

/**
 * Junta as compatibilidades das peças do produto escolhido por produto do outro lado. Só dá para
 * ligar a produtos avulsos (a referência da peça traz o productId dela); kits ficam sem esse detalhe.
 */
export function compatibilityLinksOf(product: ProductDetail): CompatibilityLinks {
  const links: Record<string, { modes: Set<string>; platforms: Set<string> }> = {};

  for (const component of product.components) {
    for (const item of component.compatibilityGroups.flatMap((group) => group.items)) {
      const productId = item.other.productId;
      if (!productId) continue;

      links[productId] ??= { modes: new Set(), platforms: new Set() };
      links[productId].modes.add(item.connectionMode);
      item.platforms.split(", ").forEach((platform) => links[productId].platforms.add(platform));
    }
  }

  return Object.fromEntries(
    Object.entries(links).map(([id, link]) => [id, { modes: [...link.modes], platforms: [...link.platforms] }]),
  );
}

export const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
