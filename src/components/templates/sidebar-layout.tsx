import type { ReactNode } from "react";

/** Coluna estreita à esquerda (filtros) e o conteúdo principal à direita. */
export function SidebarLayout({ sidebar, children }: { sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-[19px] grid items-start gap-5 md:grid-cols-[190px_minmax(0,1fr)] md:gap-3 lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-5 min-[1350px]:grid-cols-[230px_minmax(0,1fr)]">
      <aside>{sidebar}</aside>
      <section aria-label="Resultados">{children}</section>
    </div>
  );
}
