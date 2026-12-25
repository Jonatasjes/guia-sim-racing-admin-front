import type { ReactNode } from "react";

import { Card } from "@/components/atoms";
import { SiteHeader } from "@/components/organisms";

/** Estrutura das telas de acesso: um cartão estreito no centro, sem o menu do admin. */
export function AuthTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[430px] flex-1 px-[15px] pb-10 pt-[72px] max-sm:pt-8">
        <Card className="p-7 max-sm:p-5">{children}</Card>
      </main>
    </>
  );
}
