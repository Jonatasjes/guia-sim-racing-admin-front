"use client";

import { useEffect, useId, useState, useTransition, type FormEvent } from "react";

import { addOutOfStockListing } from "@/actions/add-out-of-stock-listing";
import { addPrice } from "@/actions/add-price";
import { importListings } from "@/actions/import-listings";
import { listSoldBy } from "@/actions/list-sold-by";
import { Alert, Button, ButtonLink, Checkbox, Tag, TextLink } from "@/components/atoms";
import { ErrorAlert, fieldClassName, SuggestField, TextField } from "@/components/molecules";
import { REVIEW_PATH, type Capture } from "@/lib/prices/capture";
import { formatDaysAgo, formatPrice, INTERNATIONAL_LABEL, parsePrice, PRICE_NOTE_MAX_LENGTH } from "@/lib/prices/format";
import type { ListingRow, SellerType } from "@/types/price";

import { ProductPicker } from "./product-picker";

type ProductOption = { id: string; name: string };

type CaptureFormProps = {
  capture: Capture;
  sellers: { id: string; name: string; type: SellerType }[];
  /** Loja reconhecida pelo endereço do link. */
  sellerId: string | null;
  /** O anúncio, se já estiver cadastrado. */
  existing: { listing: ListingRow; product: ProductOption } | null;
  /** Anúncios da mesma página, para escolher quando não deu para saber qual é. */
  samePage: { id: string; label: string; cashPrice: number | null; href: string }[];
};

/** Confere o que o favorito leu e salva: atualiza o preço do anúncio ou cadastra um novo. */
export function CaptureForm({ capture, sellers, sellerId: detectedSellerId, existing, samePage }: CaptureFormProps) {
  const productFieldId = useId();
  const sellerFieldId = useId();
  const last = existing?.listing.price ?? null;
  // Um anúncio pausado costuma vir sem preço; aí vale o último, só para marcar que saiu do estoque.
  const reuseLast = capture.unavailable && !capture.cashPrice && last !== null;

  const [product, setProduct] = useState<ProductOption | null>(existing?.product ?? null);
  const [sellerId, setSellerId] = useState(existing?.listing.sellerId ?? detectedSellerId ?? "");
  const [cash, setCash] = useState(() => toField(reuseLast ? String(last.cashPrice) : capture.cashPrice));
  const [soldBy, setSoldBy] = useState(capture.soldBy || last?.soldBy || "");
  const [installment, setInstallment] = useState(() => toField(capture.installmentValue));
  const [count, setCount] = useState(capture.installmentCount);
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [inStock, setInStock] = useState(!capture.unavailable);
  // O favorito não lê estes dois na página, então começam com o que já estava salvo.
  const [isInternational, setIsInternational] = useState(last?.isInternational ?? false);
  const [note, setNote] = useState(last?.note ?? "");
  const [knownSellers, setKnownSellers] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState<{ title: string; description: string; productId: string } | null>(null);
  const [saving, startSaving] = useTransition();

  const seller = existing
    ? { id: existing.listing.sellerId, name: existing.listing.sellerName, type: existing.listing.sellerType }
    : (sellers.find((item) => item.id === sellerId) ?? null);
  const isMarketplace = seller?.type === "Marketplace";
  const marketplaceId = isMarketplace ? seller.id : null;

  useEffect(() => {
    if (!marketplaceId) return;
    let active = true;
    void listSoldBy(marketplaceId).then((names) => active && setKnownSellers(names));
    return () => {
      active = false;
    };
  }, [marketplaceId]);

  if (saved) {
    return (
      <div className="grid gap-4">
        <Alert tone="success" title={saved.title} description={saved.description} />
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={REVIEW_PATH}>Conferir outros anúncios</ButtonLink>
          <ButtonLink href={`/admin/precos/${saved.productId}`} variant="secondary">
            Ver preços do produto
          </ButtonLink>
        </div>
      </div>
    );
  }

  const cashPrice = parsePrice(cash);
  const installmentValue = parsePrice(installment);
  const installmentCount = /^[1-9]\d?$/.test(count.trim()) ? Number(count) : null;
  // A loja anuncia o valor da parcela; a API guarda o total. Conta em centavos para não errar na soma.
  const installmentTotal = installmentValue && installmentCount ? (Math.round(installmentValue * 100) * installmentCount) / 100 : null;

  const cashError = cash.trim() && !cashPrice ? "Use um valor como 4.299,90." : null;
  const installmentError = installment.trim() && !installmentValue ? "Use um valor como 429,90." : null;
  const countError =
    Boolean(installment.trim()) !== Boolean(count.trim())
      ? "Preencha a parcela e a quantidade juntas."
      : count.trim() && !installmentCount
        ? "Use um número de 1 a 99."
        : null;
  const valid = Boolean(product && seller && cashPrice) && !installmentError && !countError && (!isMarketplace || soldBy.trim() !== "");
  const soldByChanged = Boolean(isMarketplace && last?.soldBy && soldBy.trim()) && last!.soldBy!.toLowerCase() !== soldBy.trim().toLowerCase();
  const changed = last !== null && cashPrice !== null && last.cashPrice !== cashPrice;
  const changes = last && cashPrice !== null && !reuseLast ? listChanges(last, { cashPrice, installmentValue, installmentCount, isInternational, note: note.trim() }) : [];

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid || !product || !seller || !cashPrice) return;
    const seenSoldBy = isMarketplace ? soldBy.trim() : "";

    startSaving(async () => {
      if (existing) {
        const result = await addPrice(existing.listing.id, {
          cashPrice,
          installmentPrice: installmentTotal,
          installmentCount,
          // O favorito não lê o frete, então fica o que já estava salvo.
          shippingPrice: last?.shippingPrice ?? null,
          inStock,
          soldBy: seenSoldBy || null,
          isInternational,
          note: note.trim(),
          collectedAt: null,
        });
        if (result.status === "error") return setErrors(result.errors);

        return setSaved({
          title: !inStock ? "Anúncio marcado como sem estoque" : changes.length > 0 ? "Preço atualizado" : "Preço conferido",
          description:
            changes.length > 0
              ? `${product.name}. ${changes.map(({ label, before, after }) => `${label}: de ${before} para ${after}`).join("; ")}.`
              : `${product.name}: ${formatPrice(cashPrice)}.`,
          productId: product.id,
        });
      }

      if (!inStock) {
        const result = await addOutOfStockListing(
          product.id,
          { sellerId: seller.id, url: capture.url, affiliateUrl, sellerProductCode: "", isActive: true },
          {
            cashPrice,
            installmentPrice: installmentTotal,
            installmentCount,
            shippingPrice: null,
            inStock: false,
            soldBy: seenSoldBy || null,
            isInternational,
            note: note.trim(),
            collectedAt: null,
          },
        );
        if (result.status === "error") return setErrors(result.errors);

        return setSaved({
          title: "Anúncio cadastrado como sem estoque",
          description: `${product.name}: ${formatPrice(cashPrice)} em ${seller.name}. Ele só entra no melhor preço quando voltar ao estoque.`,
          productId: product.id,
        });
      }

      const row = {
        line: 1,
        store: seller.name,
        soldBy: seenSoldBy,
        url: capture.url,
        affiliateUrl: affiliateUrl.trim() || null,
        cashPrice,
        installmentPrice: installmentTotal,
        installmentCount,
        isInternational,
        note: note.trim(),
        skipped: null,
        errors: [],
      };
      const result = await importListings(product.id, [row], false);
      if (result.status === "error") return setErrors(result.errors);

      setSaved({
        title: result.rows[0]?.status === "Existing" ? "Preço atualizado" : "Anúncio cadastrado",
        description:
          `${product.name}: ${formatPrice(cashPrice)} em ${seller.name}.` +
          (result.rows[0]?.isInactive ? " Este anúncio está desativado e continua fora do site." : ""),
        productId: product.id,
      });
    });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-2 gap-x-3.5 gap-y-4 max-sm:grid-cols-1">
      <div className="col-span-full min-w-0 rounded-lg border border-line bg-sub px-[15px] py-[13px]">
        <span className="block text-xs text-muted">Lido na página da loja</span>
        <TextLink href={capture.url} external className="mt-0.5 font-semibold">
          {capture.title || "Abrir anúncio"}
        </TextLink>
        {capture.unavailable && <p className="mt-1.5 text-sm text-warn">A página diz que o anúncio está indisponível ou sem estoque.</p>}
        {capture.startingAt && (
          <p className="mt-1.5 text-sm text-warn">
            O preço é “a partir de” e muda com as peças escolhidas na loja. Confira se a escolha é a do seu produto: o link não guarda.
          </p>
        )}
        {!capture.cashPrice && !reuseLast && <p className="mt-1.5 text-sm text-warn">Não encontrei o preço na página. Digite abaixo.</p>}
      </div>

      {!existing && samePage.length > 0 && (
        <div className="col-span-full rounded-lg border border-warn/30 bg-warn-bg px-[15px] py-[13px]">
          <p className="text-sm font-semibold">Você já tem anúncio cadastrado nesta página. É um destes?</p>
          <p className="mt-0.5 text-sm text-muted">Escolha para atualizar o preço dele, ou continue abaixo para cadastrar outro.</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {samePage.map((item) => (
              <ButtonLink key={item.id} href={item.href} variant="secondary">
                {item.label}
                {item.cashPrice !== null && ` · ${formatPrice(item.cashPrice)}`}
              </ButtonLink>
            ))}
          </div>
        </div>
      )}

      {existing ? (
        <div className="col-span-full flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <TextLink href={`/admin/precos/${existing.product.id}`} className="font-semibold">
            {existing.product.name}
          </TextLink>
          {last === null ? (
            <Tag>Primeiro preço</Tag>
          ) : reuseLast || cashPrice === null ? (
            <span className="text-sm text-muted">Último preço salvo: {formatPrice(last.cashPrice)}</span>
          ) : changes.length > 0 ? (
            <Tag tone="warn">{changed ? "Preço mudou" : changes.some(({ label }) => label.includes("parcela")) ? "Parcelamento mudou" : "Dados mudaram"}</Tag>
          ) : (
            <Tag tone="success">Continua igual</Tag>
          )}
          {last && <span className="text-xs text-muted">Última conferência: {formatDaysAgo(last.collectedAt).toLowerCase()}</span>}
          {changes.length > 0 && (
            <ul className="w-full space-y-1 text-sm tabular-nums">
              {changes.map(({ label, before, after }) => (
                <li key={label}>
                  {label}: <span className="text-muted">{before}</span> → <b>{after}</b>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <>
          <div>
            <label htmlFor={productFieldId} className="mb-1.5 block text-sm font-semibold">
              Produto do catálogo
            </label>
            {product ? (
              <div className="flex min-h-[43px] items-center justify-between gap-2 rounded-lg border border-line px-[11px] py-1">
                <span className="text-sm font-semibold">{product.name}</span>
                <Button id={productFieldId} variant="secondary" onClick={() => setProduct(null)}>
                  Trocar
                </Button>
              </div>
            ) : (
              <ProductPicker inputId={productFieldId} onSelect={({ id, name }) => setProduct({ id, name })} />
            )}
          </div>
          <div>
            <label htmlFor={sellerFieldId} className="mb-1.5 block text-sm font-semibold">
              Loja
            </label>
            <select id={sellerFieldId} value={sellerId} onChange={(event) => setSellerId(event.target.value)} className={fieldClassName}>
              <option value="">Escolha a loja</option>
              {sellers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {soldByChanged && (
        <p className="col-span-full text-sm text-warn">
          O vendedor na página é outro: este anúncio era de {last?.soldBy}. Confira se é a oferta certa antes de salvar.
        </p>
      )}

      <TextField
        label="Preço à vista (R$)"
        inputMode="decimal"
        className={isMarketplace ? "" : "col-span-full"}
        value={cash}
        onChange={(event) => setCash(event.target.value)}
        error={cashError}
      />
      {isMarketplace && (
        <SuggestField
          label="Vendido por"
          hint={soldByChanged ? `Antes: ${last?.soldBy}` : undefined}
          newLabel="Novo vendedor"
          options={knownSellers}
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
      <TextField label="Número de parcelas" inputMode="numeric" value={count} onChange={(event) => setCount(event.target.value)} error={countError} />

      <TextField
        label="Observação (opcional)"
        hint="Aparece no site junto do preço. Ex.: a cor do produto."
        className="col-span-full"
        maxLength={PRICE_NOTE_MAX_LENGTH}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <Checkbox label={INTERNATIONAL_LABEL} className="w-fit" checked={isInternational} onChange={(event) => setIsInternational(event.target.checked)} />
      <Checkbox label="Em estoque" className="w-fit" checked={inStock} onChange={(event) => setInStock(event.target.checked)} />
      {!existing && (
        <TextField
          label="Link de afiliado (opcional)"
          type="url"
          className="col-span-full"
          placeholder="https://"
          value={affiliateUrl}
          onChange={(event) => setAffiliateUrl(event.target.value)}
        />
      )}

      {errors.length > 0 && (
        <div className="col-span-full">
          <ErrorAlert title="Não foi possível salvar" messages={errors} />
        </div>
      )}
      <div className="col-span-full flex justify-end gap-2">
        <Button type="submit" disabled={saving || !valid}>
          {saving ? "Salvando…" : !existing ? "Cadastrar anúncio" : !inStock ? "Marcar sem estoque" : changes.length > 0 ? "Atualizar preço" : "Confirmar preço"}
        </Button>
      </div>
    </form>
  );
}

type SeenPrice = { cashPrice: number; installmentValue: number | null; installmentCount: number | null; isInternational: boolean; note: string };

/** O que mudou no preço à vista e no parcelamento, com o valor de antes e o de agora. */
function listChanges(last: NonNullable<ListingRow["price"]>, seen: SeenPrice) {
  // A API guarda o total parcelado; a tela mostra o valor de cada parcela.
  const lastValue = last.installmentPrice && last.installmentCount ? Math.round((last.installmentPrice / last.installmentCount) * 100) / 100 : null;
  const money = (value: number | null) => (value === null ? "não informado" : formatPrice(value));
  const yesNo = (value: boolean) => (value ? "sim" : "não");
  const times = (value: number | null) => (value === null ? "não informado" : `${value}x`);

  return [
    { label: "À vista", before: money(last.cashPrice), after: money(seen.cashPrice) },
    { label: "Número de parcelas", before: times(last.installmentCount), after: times(seen.installmentCount) },
    { label: "Valor da parcela", before: money(lastValue), after: money(seen.installmentValue) },
    { label: INTERNATIONAL_LABEL, before: yesNo(last.isInternational), after: yesNo(seen.isInternational) },
    { label: "Observação", before: last.note || "nenhuma", after: seen.note || "nenhuma" },
  ].filter(({ before, after }) => before !== after);
}

/** "1539.9" vira "1.539,90". O que não der para entender fica como veio, para a pessoa corrigir. */
function toField(text: string) {
  const value = parsePrice(text);
  return value === null ? text : value.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
}
