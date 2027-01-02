"use client";

import { Armchair, Box, Car, Layers, Monitor, Package, SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Tag } from "@/components/atoms";
import { ProductResultCard } from "@/components/molecules";
import { formatPrice, formatSoldBy } from "@/lib/prices/format";
import { COMPATIBILITY_RESULT_GROUPS, type CompatibilityLinks } from "@/lib/products/compatibility";
import { CATALOG_STATUS_LABELS } from "@/lib/products/labels";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type { CompatibleProduct, ProductType } from "@/types/product";

const GROUP_ICONS: Record<ProductType, ReactNode> = {
  WheelBase: <Layers />,
  SteeringWheel: <Box />,
  Pedal: <Layers />,
  Shifter: <SlidersHorizontal />,
  Handbrake: <SlidersHorizontal />,
  Accessory: <Box />,
  Kit: <Package />,
  Cockpit: <Car />,
  Seat: <Armchair />,
  MonitorStand: <Monitor />,
};

type CompatibilityResultsProps = {
  productName: string;
  items: CompatibleProduct[];
  links: CompatibilityLinks;
};

/** Produtos compatíveis agrupados por tipo, com filtro rápido por grupo. */
export function CompatibilityResults({ productName, items, links }: CompatibilityResultsProps) {
  const [filter, setFilter] = useState<ProductType | "all">("all");
  const groups = COMPATIBILITY_RESULT_GROUPS.map((group) => ({
    ...group,
    items: items.filter((item) => item.productType === group.type),
  })).filter((group) => group.items.length > 0);
  const visible = filter === "all" ? groups : groups.filter((group) => group.type === filter);

  const chip = (value: ProductType | "all", text: string, count: number) => (
    <button
      key={value}
      type="button"
      aria-pressed={filter === value}
      onClick={() => setFilter(value)}
      className={`flex items-center gap-1.5 rounded-[7px] border px-2.5 py-1.5 text-sm ${
        filter === value ? "border-foreground bg-foreground font-semibold text-background" : "border-line bg-surface text-muted hover:text-foreground"
      }`}
    >
      {text} <span className="font-mono text-xs opacity-80">({count})</span>
    </button>
  );

  return (
    <section aria-live="polite">
      <div className="mt-7">
        <h2 className="text-2xl font-[650] tracking-[-0.045em]">
          {items.length === 1 ? "1 produto compatível" : `${items.length} produtos compatíveis`} com {productName}
        </h2>
        <p className="mt-[3px] text-xs text-muted">Resultados agrupados por tipo de produto, com o melhor preço à vista de cada um.</p>
      </div>

      <div aria-label="Filtrar por tipo" className="mb-[22px] mt-[15px] flex flex-wrap gap-[7px]">
        {chip("all", "Todos", items.length)}
        {groups.map((group) => chip(group.type, group.label, group.items.length))}
      </div>

      {visible.map((group) => (
        <section key={group.type} aria-labelledby={`grupo-${group.type}`} className="mb-[22px]">
          <div className="mb-2.5 flex items-center gap-[9px] after:h-px after:flex-1 after:bg-line [&>svg]:size-4 [&>svg]:text-muted [&>svg]:[stroke-width:1.75]">
            {GROUP_ICONS[group.type]}
            <h3 id={`grupo-${group.type}`} className="text-base font-[650] tracking-[-0.025em]">
              {group.label}
            </h3>
            <Tag>{group.items.length}</Tag>
          </div>
          <div className="grid grid-cols-3 gap-[9px] max-[950px]:grid-cols-2 max-[620px]:grid-cols-1">
            {group.items.map((item) => {
              const link = links[item.id];
              return (
                <ProductResultCard
                  key={item.id}
                  href={`/admin/produtos/${item.id}`}
                  name={item.name}
                  sku={item.sku}
                  brand={item.brand}
                  status={CATALOG_STATUS_LABELS[item.status]}
                  imageUrl={item.imageUrl && formatImageLink(item.imageUrl)}
                  detail={link ? `${link.modes.join(" / ")} · ${link.platforms.join(", ")}` : undefined}
                  price={
                    item.bestPrice && {
                      value: formatPrice(item.bestPrice.cashPrice),
                      store: [item.bestPrice.sellerName, formatSoldBy(item.bestPrice.sellerName, item.bestPrice.soldBy)].filter(Boolean).join(", "),
                    }
                  }
                />
              );
            })}
          </div>
        </section>
      ))}
    </section>
  );
}
