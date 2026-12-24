"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/atoms";

/** Tenta carregar a página de novo (busca os dados outra vez no servidor). */
export function RefreshButton({ label = "Tentar novamente" }: { label?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button disabled={pending} onClick={() => startTransition(() => router.refresh())}>
      {pending ? "Carregando…" : label}
    </Button>
  );
}
