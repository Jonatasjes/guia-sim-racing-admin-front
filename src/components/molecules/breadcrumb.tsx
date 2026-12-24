import { ChevronRight, Layers } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

export type BreadcrumbItem = string | { label: string; href: string };

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  /** "section": trilha discreta acima do título; "trail": caminho com links, para voltar. */
  variant?: "section" | "trail";
};

/** Trilha de navegação (ex.: Administração / Importar catálogo, ou Produtos › Base MOZA R5). */
export function Breadcrumb({ items, variant = "section" }: BreadcrumbProps) {
  const trail = variant === "trail";

  return (
    <nav aria-label="Você está em" className={`flex items-center text-muted ${trail ? "mb-5 gap-[9px] text-[13px]" : "mb-3 gap-2 text-xs"}`}>
      {!trail && <Layers aria-hidden className="size-3.5" strokeWidth={1.75} />}
      {items.map((item, index) => {
        const label = typeof item === "string" ? item : item.label;
        const last = index === items.length - 1;

        return (
          <Fragment key={`${label}-${index}`}>
            {index > 0 &&
              (trail ? (
                <ChevronRight aria-hidden className="size-3.5" strokeWidth={1.75} />
              ) : (
                <span aria-hidden className="text-strong">/</span>
              ))}
            {typeof item !== "string" && !last ? (
              <Link href={item.href} className="hover:underline">
                {label}
              </Link>
            ) : (
              <span aria-current={last ? "page" : undefined} className={trail && last ? "truncate" : ""}>
                {label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
