import Link from "next/link";
import type { ReactNode } from "react";

type StatTileProps = {
  label: string;
  /** Número (formatado aqui) ou um texto curto já pronto (ex.: um preço ou "Há 2 dias"). */
  value: number | string;
  icon: ReactNode;
  /** Linha de apoio embaixo do número. */
  hint?: string;
  /** Leva para a página relacionada (o cartão inteiro vira link). */
  href?: string;
  /** "warn" destaca o número quando pede atenção (ex.: produtos sem imagem). */
  tone?: "default" | "warn";
};

/** Cartão com um número em destaque (totais do painel). */
export function StatTile({ label, value, icon, hint, href, tone = "default" }: StatTileProps) {
  const content = (
    <>
      <p className="flex items-center gap-2 text-sm text-muted [&>svg]:size-4">
        {icon}
        {label}
      </p>
      <p className={`mt-2 text-3xl font-[650] tabular-nums tracking-[-0.045em] ${tone === "warn" ? "text-warn" : ""}`}>
        {typeof value === "number" ? value.toLocaleString("pt-BR") : value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  );

  const box = "block rounded-xl border border-line bg-surface p-[17px_19px] shadow-card";

  return href ? (
    <Link href={href} className={`${box} transition-colors hover:border-strong`}>
      {content}
    </Link>
  ) : (
    <div className={box}>{content}</div>
  );
}
