import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/atoms";
import { Breadcrumb } from "@/components/molecules";
import { NewSetupForm } from "@/components/organisms";

export const metadata: Metadata = {
  title: "Novo setup",
  robots: { index: false },
};

export default function NewSetupPage() {
  return (
    <div className="-mt-[15px]">
      <Breadcrumb variant="trail" items={[{ label: "Setups", href: "/admin/setups" }, "Novo setup"]} />
      <h1 className="text-3xl font-[650] leading-[1.2] tracking-[-0.055em] max-sm:text-2xl">Novo setup</h1>
      <p className="mt-1.5 max-w-[760px] text-sm text-muted">
        Escolha os produtos e salve como rascunho para ver o total e conferir se as peças funcionam juntas.
      </p>
      {/* O editor de texto gera ids aleatórios, então o formulário não pode ser montado no build. */}
      <Suspense fallback={<Skeleton className="mt-5 h-[470px] rounded-xl" />}>
        <NewSetupForm />
      </Suspense>
    </div>
  );
}
