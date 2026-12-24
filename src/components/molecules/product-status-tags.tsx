import { Tag } from "@/components/atoms";
import { CATALOG_STATUS_LABELS } from "@/lib/products/labels";
import type { CatalogStatus } from "@/types/product";

/**
 * Situação do produto. "Desativado" (escondido do site) toma o lugar de "Ativo", para os dois não
 * aparecerem juntos; "Descontinuado" (saiu de linha) aparece sempre.
 */
export function ProductStatusTags({ status, isActive }: { status: CatalogStatus; isActive: boolean }) {
  return (
    <>
      {(isActive || status !== "Active") && <Tag>{CATALOG_STATUS_LABELS[status]}</Tag>}
      {!isActive && <Tag tone="warn">Desativado</Tag>}
    </>
  );
}
