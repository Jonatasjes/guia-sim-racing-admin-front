"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";

import { deletePrice } from "@/actions/delete-price";
import { Button, IconButton } from "@/components/atoms";
import { Dialog, ErrorAlert } from "@/components/molecules";

type DeletePriceButtonProps = {
  listingId: string;
  priceId: string;
  /** Como identificar o preço na confirmação, ex.: "R$ 4.399,90 de KaBuM em 23/12/2026". */
  description: string;
};

/** Lixeira que apaga um preço do histórico, com confirmação. */
export function DeletePriceButton({ listingId, priceId, description }: DeletePriceButtonProps) {
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [deleting, startDelete] = useTransition();

  function close() {
    setOpen(false);
    setErrors([]);
  }

  function confirm() {
    startDelete(async () => {
      const result = await deletePrice(listingId, priceId);
      if (result.status === "error") setErrors(result.errors);
      else close();
    });
  }

  return (
    <>
      <IconButton label={`Apagar ${description}`} onClick={() => setOpen(true)}>
        <Trash2 aria-hidden strokeWidth={1.75} />
      </IconButton>
      <Dialog
        open={open}
        title="Apagar este preço?"
        onClose={() => !deleting && close()}
        actions={
          <>
            <Button variant="secondary" disabled={deleting} onClick={close}>
              Cancelar
            </Button>
            <Button variant="danger" disabled={deleting} onClick={confirm}>
              {deleting ? "Apagando…" : "Apagar"}
            </Button>
          </>
        }
      >
        <p>
          <strong className="font-semibold text-foreground">{description}</strong> sai do histórico e não dá para desfazer. Se for o preço
          atual do anúncio, o anterior volta a valer.
        </p>
        {errors.length > 0 && (
          <div className="mt-3">
            <ErrorAlert title="Não foi possível apagar" messages={errors} />
          </div>
        )}
      </Dialog>
    </>
  );
}
