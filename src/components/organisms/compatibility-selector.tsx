"use client";

import { ArrowLeftRight, Box, CircleAlert, ExternalLink, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button, Card, Tag } from "@/components/atoms";
import { ProductThumbnail } from "@/components/molecules";

import { ProductPicker } from "./product-picker";

export const PRODUCT_SEARCH_INPUT_ID = "busca-produto";

export type SelectedProduct = {
  id: string;
  name: string;
  sku: string;
  brand: string;
  typeLabel: string;
  imageUrl: string | null;
};

type CompatibilitySelectorProps =
  | { status: "selected"; product: SelectedProduct }
  | { status: "empty" }
  /** O produto da URL não existe (ou o id é inválido). */
  | { status: "missing" };

/** Cartão do produto escolhido para o teste, com a busca para escolher ou trocar. */
export function CompatibilitySelector(props: CompatibilitySelectorProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [missingDismissed, setMissingDismissed] = useState(false);

  function select(id: string) {
    setEditing(false);
    startTransition(() => router.replace(`/admin/compatibilidade?produto=${encodeURIComponent(id)}`, { scroll: false }));
  }

  const label = (icon: React.ReactNode, text: string) => (
    <p className="mb-[11px] flex items-center gap-[7px] text-xs font-semibold text-muted [&>svg]:size-[15px]">
      {icon}
      {text}
    </p>
  );

  if (props.status === "missing" && !missingDismissed) {
    return (
      <Card className="mt-6 p-[17px_19px]">
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-error-line bg-error-bg p-[13px_15px] text-error">
          <CircleAlert aria-hidden className="mt-0.5 size-[18px] shrink-0" strokeWidth={1.75} />
          <div>
            <strong className="block font-[650]">Produto não encontrado</strong>
            <p className="mt-0.5 text-[13px]">O produto escolhido não existe mais no catálogo.</p>
          </div>
        </div>
        <Button variant="secondary" className="mt-3" onClick={() => setMissingDismissed(true)}>
          Escolher outro produto
        </Button>
      </Card>
    );
  }

  if (props.status !== "selected" || editing) {
    return (
      // overflow-visible: a lista de sugestões passa da borda do cartão.
      <Card className="mt-6 overflow-visible! p-[17px_19px]" aria-label="Selecionar produto">
        {label(<Search aria-hidden strokeWidth={1.75} />, pending ? "Carregando…" : "Selecionar produto")}
        <ProductPicker
          inputId={PRODUCT_SEARCH_INPUT_ID}
          autoFocus={editing || missingDismissed}
          onSelect={(product) => select(product.id)}
          onCancel={() => setEditing(false)}
        />
        {props.status === "selected" && (
          <button type="button" onClick={() => setEditing(false)} className="mt-[9px] text-[13px] text-muted underline underline-offset-[3px] hover:text-foreground">
            Cancelar troca
          </button>
        )}
      </Card>
    );
  }

  const { product } = props;

  return (
    <Card className={`mt-6 p-[17px_19px] ${pending ? "opacity-60" : ""}`} aria-label="Produto selecionado">
      {label(<Box aria-hidden strokeWidth={1.75} />, "Produto selecionado")}
      <div className="flex items-center gap-3.5 max-sm:flex-wrap">
        <ProductThumbnail src={product.imageUrl} alt={product.name} size={76} height={66} fit="contain" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-[650] tracking-[-0.04em]">{product.name}</h2>
          <p className="mt-[3px] flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="font-mono">{product.sku}</span>
            <Tag>{product.typeLabel}</Tag>
            <span>{product.brand}</span>
          </p>
        </div>
        <div className="flex items-center gap-[9px] max-sm:w-full">
          <Link href={`/admin/produtos/${product.id}`} className="inline-flex items-center gap-[5px] text-[13px] font-[550] underline-offset-[3px] hover:underline">
            Ver detalhes
            <ExternalLink aria-hidden className="size-[15px]" strokeWidth={1.75} />
          </Link>
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <ArrowLeftRight aria-hidden strokeWidth={1.75} />
            Trocar produto
          </Button>
        </div>
      </div>
    </Card>
  );
}
