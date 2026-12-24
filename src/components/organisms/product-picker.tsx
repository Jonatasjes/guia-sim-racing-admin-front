"use client";

import { Search } from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { searchProducts } from "@/actions/search-products";
import { Tag } from "@/components/atoms";
import { ProductThumbnail } from "@/components/molecules";
import { PRODUCT_TYPE_LABELS } from "@/lib/products/labels";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type { ProductRow, ProductType } from "@/types/product";

type ProductPickerProps = {
  /** Id do campo, para um <label htmlFor> de fora poder focar a busca. */
  inputId: string;
  autoFocus?: boolean;
  /** Mostra só produtos desse tipo. */
  productType?: ProductType;
  /** Produtos que não devem aparecer (ex.: já escolhidos). */
  excludeIds?: string[];
  onSelect: (product: ProductRow) => void;
  /** Esc com a lista fechada (ex.: cancelar a troca de produto). */
  onCancel?: () => void;
};

/** Campo de busca com lista de sugestões (combobox), buscando na API por nome, marca ou SKU. */
export function ProductPicker({ inputId, autoFocus = false, productType, excludeIds, onSelect, onCancel }: ProductPickerProps) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<ProductRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [focusIndex, setFocusIndex] = useState(-1);
  const [loading, startLoading] = useTransition();
  const requestRef = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const items = excludeIds ? results.filter((product) => !excludeIds.includes(product.id)) : results;

  // Busca com espera curta depois da digitação; só a resposta mais recente vale.
  useEffect(() => {
    if (!open) return;
    const request = ++requestRef.current;
    const timer = setTimeout(() => {
      startLoading(async () => {
        const result = await searchProducts(query, productType);
        if (request !== requestRef.current) return;
        setResults(result.status === "ok" ? result.items : []);
        setError(result.status === "ok" ? null : result.errors.join(" "));
        setFocusIndex(-1);
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [query, open, productType]);

  useEffect(() => {
    if (focusIndex >= 0) listRef.current?.children[focusIndex]?.scrollIntoView({ block: "nearest" });
  }, [focusIndex]);

  function choose(product: ProductRow) {
    setOpen(false);
    onSelect(product);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const offset = event.key === "ArrowDown" ? 1 : -1;
      setFocusIndex((index) => Math.max(0, Math.min(items.length - 1, index + offset)));
    } else if (event.key === "Enter" && open && items[focusIndex]) {
      event.preventDefault();
      choose(items[focusIndex]);
    } else if (event.key === "Escape") {
      if (open) setOpen(false);
      else onCancel?.();
    }
  }

  const optionId = (index: number) => `${listId}-${index}`;

  return (
    <div className="relative">
      <div className="flex h-[43px] items-center gap-[9px] rounded-lg border border-strong bg-background px-[11px] text-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-muted">
        <Search aria-hidden className="size-[18px] shrink-0" strokeWidth={1.75} />
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-label="Buscar produto"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && focusIndex >= 0 ? optionId(focusIndex) : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="Buscar por nome, marca ou SKU"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="h-full w-full border-0 bg-transparent text-foreground outline-none placeholder:text-muted"
        />
      </div>

      {open && (
        <div
          id={listId}
          ref={listRef}
          role="listbox"
          aria-label="Produtos"
          aria-busy={loading}
          className="absolute inset-x-0 top-12 z-[5] max-h-[340px] overflow-auto rounded-[9px] border border-line bg-surface p-1 shadow-[0_5px_20px_#0002]"
        >
          {items.map((product, index) => (
            <div
              key={product.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === focusIndex}
              // mousedown evita o blur do campo antes do clique.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(product)}
              onMouseEnter={() => setFocusIndex(index)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-md p-[7px] ${index === focusIndex ? "bg-sub" : ""}`}
            >
              <ProductThumbnail src={product.imageUrl && formatImageLink(product.imageUrl)} alt="" size={39} height={34} fit="contain" />
              <span className="min-w-0 flex-1">
                <b className="block text-sm font-semibold">{product.name}</b>
                <span className="block font-mono text-xs text-muted">{product.sku}</span>
              </span>
              <Tag>{PRODUCT_TYPE_LABELS[product.productType]}</Tag>
            </div>
          ))}
          {items.length === 0 && (
            <p className="p-3 text-xs text-muted">
              {loading ? "Buscando…" : error ? error : "Nenhum produto encontrado."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
