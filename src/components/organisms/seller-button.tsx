"use client";

import { Pencil, Plus } from "lucide-react";
import { useId, useState, useTransition, type FormEvent } from "react";

import { saveSeller } from "@/actions/save-seller";
import { Button, Checkbox, IconButton } from "@/components/atoms";
import { Dialog, ErrorAlert, TextField } from "@/components/molecules";
import type { SellerRow } from "@/types/price";

/** "Cadastrar loja" ou o lápis de editar, com o diálogo de nome, site e situação. */
export function SellerButton({ seller }: { seller?: SellerRow }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {seller ? (
        <IconButton label={`Editar ${seller.name}`} onClick={() => setOpen(true)}>
          <Pencil aria-hidden strokeWidth={1.75} />
        </IconButton>
      ) : (
        <Button onClick={() => setOpen(true)}>
          <Plus aria-hidden strokeWidth={1.75} />
          Cadastrar loja
        </Button>
      )}
      {open && <SellerDialog seller={seller} onClose={() => setOpen(false)} />}
    </>
  );
}

function SellerDialog({ seller, onClose }: { seller?: SellerRow; onClose: () => void }) {
  const formId = useId();
  const [name, setName] = useState(seller?.name ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(seller?.websiteUrl ?? "");
  const [isActive, setIsActive] = useState(seller?.isActive ?? true);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();

  function submit(event: FormEvent) {
    event.preventDefault();
    startSaving(async () => {
      const result = await saveSeller(seller?.id ?? null, { name, websiteUrl, isActive });
      if (result.status === "error") setErrors(result.errors);
      else onClose();
    });
  }

  return (
    <Dialog
      open
      title={seller ? "Editar loja" : "Cadastrar loja"}
      onClose={() => !saving && onClose()}
      actions={
        <>
          <Button variant="secondary" disabled={saving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} disabled={saving || !name.trim()}>
            {saving ? "Salvando…" : "Salvar loja"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="grid gap-3.5 pt-1 text-foreground">
        <TextField label="Nome" autoFocus maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
        <TextField
          label="Site (opcional)"
          type="url"
          inputMode="url"
          placeholder="https://"
          maxLength={500}
          value={websiteUrl}
          onChange={(event) => setWebsiteUrl(event.target.value)}
        />
        {seller && (
          <div>
            <Checkbox label="Loja ativa" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
            {!isActive && (
              <p className="mt-1.5 text-xs text-muted">
                Os anúncios desta loja saem do melhor preço e da média. O histórico continua guardado.
              </p>
            )}
          </div>
        )}
        {errors.length > 0 && <ErrorAlert title="Não foi possível salvar a loja" messages={errors} />}
      </form>
    </Dialog>
  );
}
