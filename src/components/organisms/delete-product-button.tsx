"use client";

import { useState, useTransition } from "react";

import { deleteProduct } from "@/actions/delete-product";
import { Button } from "@/components/atoms";
import { Dialog, ErrorAlert } from "@/components/molecules";

/** "Excluir produto" com confirmação. Depois de excluir, volta para a listagem com o aviso. */
export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [deleting, startDelete] = useTransition();

  function close() {
    setOpen(false);
    setErrors([]);
  }

  function confirm() {
    startDelete(async () => {
      // Com sucesso, a action redireciona e esta tela deixa de existir.
      const result = await deleteProduct(id, name, `/admin/produtos?excluido=${encodeURIComponent(name)}`);
      if (result?.status === "error") setErrors(result.errors);
    });
  }

  return (
    <>
      <Button variant="danger-outline" onClick={() => setOpen(true)}>
        Excluir produto
      </Button>
      <Dialog
        open={open}
        title={`Excluir ${name}?`}
        onClose={() => !deleting && close()}
        actions={
          <>
            <Button variant="secondary" disabled={deleting} onClick={close}>
              Cancelar
            </Button>
            <Button variant="danger" disabled={deleting} onClick={confirm}>
              {deleting ? "Excluindo…" : "Excluir"}
            </Button>
          </>
        }
      >
        <p>
          Os componentes e as compatibilidades continuam no catálogo, mas os anúncios e o histórico de preços do produto são apagados. Se o produto estiver na planilha, a próxima importação
          vai criá-lo de novo.
        </p>
        {errors.length > 0 && (
          <div className="mt-3">
            <ErrorAlert title="Não foi possível excluir" messages={errors} />
          </div>
        )}
      </Dialog>
    </>
  );
}
