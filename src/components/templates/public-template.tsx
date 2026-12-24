import type { ReactNode } from "react";

import { SiteHeader } from "@/components/organisms";

/** Estrutura das páginas do site: cabeçalho e área de conteúdo centralizada. */
export function PublicTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10 max-sm:px-[15px]">{children}</main>
    </>
  );
}
