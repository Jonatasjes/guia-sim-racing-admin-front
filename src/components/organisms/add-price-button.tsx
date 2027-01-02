"use client";

import { useEffect, useId, useState, useTransition, type FormEvent } from "react";

import { addPrice } from "@/actions/add-price";
import { listSoldBy } from "@/actions/list-sold-by";
import { Button, Checkbox } from "@/components/atoms";
import { Dialog, ErrorAlert, SuggestField, TextField } from "@/components/molecules";
import { formatPrice, INTERNATIONAL_LABEL, parsePrice, PRICE_NOTE_MAX_LENGTH, toDay } from "@/lib/prices/format";

type AddPriceButtonProps = {
  listingId: string;
  sellerId: string;
  sellerName: string;
  /** Em marketplace, o formulário pede quem vende. */
  isMarketplace: boolean;
  /** Quem vendia no último preço, para já vir preenchido. */
  lastSoldBy: string | null;
  /** Se o último preço era de compra internacional, para já vir marcado. */
  lastIsInternational: boolean;
  /** Observação do último preço, para já vir preenchida. */
  lastNote: string | null;
};

/** "Lançar preço" com o diálogo para digitar o preço visto na loja. */
export function AddPriceButton(props: AddPriceButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" aria-label={`Lançar preço de ${props.sellerName}`} onClick={() => setOpen(true)}>
        Lançar preço
      </Button>
      {open && <AddPriceDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function AddPriceDialog({ listingId, sellerId, sellerName, isMarketplace, lastSoldBy, lastIsInternational, lastNote, onClose }: AddPriceButtonProps & { onClose: () => void }) {
  const formId = useId();
  const [today] = useState(() => toDay(new Date()));
  const [cash, setCash] = useState("");
  const [installment, setInstallment] = useState("");
  const [count, setCount] = useState("");
  const [shipping, setShipping] = useState("");
  const [soldBy, setSoldBy] = useState(lastSoldBy ?? "");
  const [knownSellers, setKnownSellers] = useState<string[]>([]);
  const [inStock, setInStock] = useState(true);
  const [isInternational, setIsInternational] = useState(lastIsInternational);
  const [note, setNote] = useState(lastNote ?? "");
  const [day, setDay] = useState(today);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();

  useEffect(() => {
    if (!isMarketplace) return;
    let active = true;
    void listSoldBy(sellerId).then((names) => active && setKnownSellers(names));
    return () => {
      active = false;
    };
  }, [isMarketplace, sellerId]);

  // O próprio site também vende em muitos marketplaces, então entra na lista mesmo sem ter sido usado.
  const sellerOptions = knownSellers.some((name) => name.toLowerCase() === sellerName.toLowerCase()) ? knownSellers : [...knownSellers, sellerName];

  const values = { cash: parsePrice(cash), installment: parsePrice(installment), shipping: parsePrice(shipping) };
  const invalid = (text: string, value: number | null) => (text.trim() && value === null ? "Use um valor como 4.299,90." : null);
  const cashError = invalid(cash, values.cash) ?? (values.cash === 0 ? "O preço deve ser maior que zero." : null);
  const installmentError =
    invalid(installment, values.installment) ?? (values.installment === 0 ? "A parcela deve ser maior que zero." : null);
  const shippingError = invalid(shipping, values.shipping);
  // A loja anuncia o valor da parcela; a API guarda o total. Conta em centavos para não errar na soma.
  const installmentCount = /^[1-9]\d?$/.test(count.trim()) ? Number(count) : null;
  const installmentTotal =
    values.installment && installmentCount ? (Math.round(values.installment * 100) * installmentCount) / 100 : null;
  const incomplete = Boolean(installment.trim()) !== Boolean(count.trim());

  const countError = incomplete
    ? "Preencha a parcela e a quantidade juntas."
    : count.trim() && !installmentCount
      ? "Use um número de 1 a 99."
      : null;

  const valid = Boolean(values.cash) && !installmentError && !shippingError && !countError && day !== "" && day <= today && (!isMarketplace || soldBy.trim() !== "");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid || values.cash === null) return;
    const cashPrice = values.cash;

    startSaving(async () => {
      const result = await addPrice(listingId, {
        cashPrice,
        installmentPrice: installmentTotal,
        installmentCount,
        shippingPrice: values.shipping,
        inStock,
        soldBy: isMarketplace ? soldBy.trim() : null,
        isInternational,
        note: note.trim(),
        // Hoje vale a hora atual; num dia passado, meio-dia de Brasília.
        collectedAt: day === today ? null : `${day}T12:00:00-03:00`,
      });
      if (result.status === "error") setErrors(result.errors);
      else onClose();
    });
  }

  return (
    <Dialog
      open
      size="lg"
      title="Lançar preço"
      subtitle={sellerName}
      onClose={() => !saving && onClose()}
      actions={
        <>
          <Button variant="secondary" disabled={saving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} disabled={saving || !valid}>
            {saving ? "Salvando…" : "Salvar preço"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="grid grid-cols-2 gap-3.5 pt-2 text-foreground max-sm:grid-cols-1">
        <TextField
          label="Preço à vista (R$)"
          hint="PIX ou boleto. É o que entra no melhor preço e na média."
          className="col-span-full"
          inputMode="decimal"
          placeholder="4.299,90"
          autoFocus
          value={cash}
          onChange={(event) => setCash(event.target.value)}
          error={cashError}
        />
        {isMarketplace && (
          <SuggestField
            label="Vendido por"
            hint={`Quem vende em ${sellerName}. Escolha um da lista ou digite um nome novo.`}
            newLabel="Novo vendedor"
            options={sellerOptions}
            className="col-span-full"
            maxLength={100}
            value={soldBy}
            onChange={setSoldBy}
          />
        )}
        <TextField
          label="Valor da parcela (R$, opcional)"
          hint={installmentTotal ? `Total parcelado: ${formatPrice(installmentTotal)}` : undefined}
          inputMode="decimal"
          value={installment}
          onChange={(event) => setInstallment(event.target.value)}
          error={installmentError}
        />
        <TextField
          label="Número de parcelas"
          type="number"
          inputMode="numeric"
          min={1}
          max={99}
          step={1}
          value={count}
          onChange={(event) => setCount(event.target.value)}
          error={countError}
        />
        <TextField
          label="Frete (R$, opcional)"
          hint="0 é frete grátis. Vazio é não informado."
          inputMode="decimal"
          value={shipping}
          onChange={(event) => setShipping(event.target.value)}
          error={shippingError}
        />
        <TextField
          label="Data do preço"
          type="date"
          max={today}
          value={day}
          onChange={(event) => setDay(event.target.value)}
          error={day > today ? "A data não pode estar no futuro." : null}
        />
        <TextField
          label="Observação (opcional)"
          hint="Aparece no site junto do preço. Ex.: a cor do produto."
          className="col-span-full"
          maxLength={PRICE_NOTE_MAX_LENGTH}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <Checkbox label="Em estoque" className="w-fit" checked={inStock} onChange={(event) => setInStock(event.target.checked)} />
        <Checkbox label={INTERNATIONAL_LABEL} className="w-fit" checked={isInternational} onChange={(event) => setIsInternational(event.target.checked)} />
        {errors.length > 0 && (
          <div className="col-span-full">
            <ErrorAlert title="Não foi possível salvar o preço" messages={errors} />
          </div>
        )}
      </form>
    </Dialog>
  );
}
