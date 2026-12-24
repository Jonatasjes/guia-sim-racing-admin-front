"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, useTransition } from "react";

import { setProductActive } from "@/actions/set-product-active";
import { Button } from "@/components/atoms";
import { ErrorAlert } from "@/components/molecules";

/** "Desativar" ou "Ativar", conforme a situação do produto. Dá para voltar atrás, então não pede confirmação. */
export function ProductActiveButton({ id, isActive }: { id: string; isActive: boolean }) {
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();

  function toggle() {
    startSaving(async () => {
      const result = await setProductActive(id, !isActive);
      setErrors(result.status === "error" ? result.errors : []);
    });
  }

  return (
    <>
      <Button
        variant="secondary"
        className="min-h-[37px]"
        disabled={saving}
        title={isActive ? "Esconde o produto do site, sem apagar nada" : "Volta a mostrar o produto no site"}
        onClick={toggle}
      >
        {isActive ? <EyeOff aria-hidden strokeWidth={1.75} /> : <Eye aria-hidden strokeWidth={1.75} />}
        {saving ? "Salvando…" : isActive ? "Desativar" : "Ativar"}
      </Button>
      {errors.length > 0 && (
        <div className="order-last w-full">
          <ErrorAlert title="Não foi possível salvar" messages={errors} />
        </div>
      )}
    </>
  );
}
