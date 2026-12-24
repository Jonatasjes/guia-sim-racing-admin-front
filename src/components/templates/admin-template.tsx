import type { ReactNode } from "react";

import { AdminHeader } from "@/components/organisms";

/** Estrutura das páginas da área administrativa. */
export function AdminTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 pb-7 pt-[42px] max-sm:px-[15px] max-sm:pt-[25px] min-[1450px]:pt-[52px]">
        {children}
      </main>
    </>
  );
}
