"use client";

import { Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useId, useState, useTransition, type FormEvent } from "react";

import { saveListing } from "@/actions/save-listing";
import { Button, IconButton } from "@/components/atoms";
import { Dialog, ErrorAlert, TextField, fieldClassName } from "@/components/molecules";
import type { ListingRow } from "@/types/price";

type SellerOption = { id: string; name: string };

type ListingButtonProps = {
  productId: string;
  productName: string;
  sellers: SellerOption[];
  /** Anúncio a editar; sem ele, o botão cadastra um novo. */
  listing?: ListingRow;
};

/** "Cadastrar anúncio" ou o lápis de editar, com o diálogo de loja, links e código. */
export function ListingButton(props: ListingButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {props.listing ? (
        <IconButton label={`Editar anúncio de ${props.listing.sellerName}`} onClick={() => setOpen(true)}>
          <Pencil aria-hidden strokeWidth={1.75} />
        </IconButton>
      ) : (
        <Button onClick={() => setOpen(true)}>
          <Plus aria-hidden strokeWidth={1.75} />
          Cadastrar anúncio
        </Button>
      )}
      {/* Montado só quando aberto: cada abertura começa com os dados atuais. */}
      {open && <ListingDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function ListingDialog({ productId, productName, sellers, listing, onClose }: ListingButtonProps & { onClose: () => void }) {
  const formId = useId();
  const [sellerId, setSellerId] = useState(listing?.sellerId ?? "");
  const [url, setUrl] = useState(listing?.url ?? "");
  const [affiliateUrl, setAffiliateUrl] = useState(listing?.affiliateUrl ?? "");
  const [code, setCode] = useState(listing?.sellerProductCode ?? "");
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();

  // A loja do anúncio pode estar desativada e não vir na lista.
  const options =
    listing && !sellers.some((seller) => seller.id === listing.sellerId)
      ? [{ id: listing.sellerId, name: listing.sellerName }, ...sellers]
      : sellers;

  function submit(event: FormEvent) {
    event.preventDefault();
    startSaving(async () => {
      const result = await saveListing(productId, listing?.id ?? null, {
        sellerId,
        url,
        affiliateUrl,
        sellerProductCode: code,
        isActive: listing?.isActive ?? true,
      });
      if (result.status === "error") setErrors(result.errors);
      else onClose();
    });
  }

  return (
    <Dialog
      open
      size="lg"
      title={listing ? "Editar anúncio" : "Cadastrar anúncio"}
      subtitle={productName}
      onClose={() => !saving && onClose()}
      actions={
        <>
          <Button variant="secondary" disabled={saving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} disabled={saving || !sellerId || !url.trim()}>
            {saving ? "Salvando…" : "Salvar anúncio"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="grid gap-3.5 pt-2 text-foreground">
        <div>
          <label htmlFor={`${formId}-seller`} className="mb-1.5 block text-sm font-semibold">
            Loja
          </label>
          <select id={`${formId}-seller`} value={sellerId} onChange={(event) => setSellerId(event.target.value)} className={fieldClassName}>
            <option value="">Escolha a loja</option>
            {options.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-muted">
            A loja não está na lista?{" "}
            <Link href="/admin/lojas" className="underline underline-offset-[3px]">
              Cadastre em Lojas
            </Link>
          </p>
        </div>
        <TextField
          label="Link do anúncio"
          hint="Página do produto na loja, sem ser o de afiliado. Só produto novo. No Mercado Livre, use o link com /p/MLB."
          type="url"
          inputMode="url"
          placeholder="https://"
          maxLength={1000}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <TextField
          label="Link de afiliado (opcional)"
          hint="O que o site vai usar no botão de compra. Gere no programa de afiliados da loja."
          type="url"
          inputMode="url"
          placeholder="https://"
          maxLength={1000}
          value={affiliateUrl}
          onChange={(event) => setAffiliateUrl(event.target.value)}
        />
        <TextField label="Código do produto na loja (opcional)" maxLength={100} value={code} onChange={(event) => setCode(event.target.value)} />
        {errors.length > 0 && <ErrorAlert title="Não foi possível salvar o anúncio" messages={errors} />}
      </form>
    </Dialog>
  );
}
