"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useState, useTransition, type ReactNode } from "react";

import { deleteSetup } from "@/actions/delete-setup";
import { saveSetup } from "@/actions/save-setup";
import { Button, ButtonLink, Card, Checkbox, IconButton, Tag } from "@/components/atoms";
import { Dialog, ErrorAlert, ProductThumbnail } from "@/components/molecules";
import { useUnsavedWarning } from "@/lib/hooks/use-unsaved-warning";
import { PLATFORM_FILTER_VALUES, PLATFORM_LABELS, PRODUCT_TYPE_LABELS, SETUP_STATUS_LABELS } from "@/lib/products/labels";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type { Platform, ProductRow } from "@/types/product";
import type { SetupOption, SetupStatus } from "@/types/setup";

import { ProductPicker } from "./product-picker";
import { RichTextEditor } from "./rich-text-editor";

// Mesmos limites da API (RequestSetupValidator).
const TITLE_MAX_LENGTH = 200;
const SUMMARY_MAX_LENGTH = 500;
const SLUG_MAX_LENGTH = 150;
const NOTE_MAX_LENGTH = 200;

const LIST_HREF = "/admin/setups";

const FIELD =
  "w-full rounded-[7px] border border-strong bg-background px-[11px] text-sm text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted";
const LABEL = "mb-1.5 block text-sm font-semibold";
const HINT = "mt-1 text-xs text-muted";

type SetupEditorProps = {
  /** Null ao criar. */
  setupId: string | null;
  initial: {
    title: string;
    slug: string;
    summary: string;
    content: string;
    status: SetupStatus;
    platforms: Platform[];
    products: ProductRow[];
    options: SetupOption<ProductRow>[];
  };
  /** Chamado depois de criar, junto com a ida para a tela de edição. */
  onCreated?: () => void;
};

/** Formulário do setup: produtos, plataformas, título, resumo e texto. */
export function SetupEditor({ setupId, initial, onCreated }: SetupEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [summary, setSummary] = useState(initial.summary);
  const [content, setContent] = useState<string | null>(initial.content || null);
  const [platforms, setPlatforms] = useState(initial.platforms);
  const [products, setProducts] = useState(initial.products);
  const [options, setOptions] = useState(initial.options);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteErrors, setDeleteErrors] = useState<string[]>([]);
  const [deleting, startDelete] = useTransition();

  useUnsavedWarning(dirty);

  const published = initial.status === "Published";

  /** Envolve um setter para marcar que há alterações não salvas. */
  function edit<T>(set: (value: T) => void) {
    return (value: T) => {
      set(value);
      setDirty(true);
    };
  }

  const changeProducts = edit(setProducts);
  const changeOptions = edit(setOptions);
  const usedIds = [...products, ...options.map((option) => option.product)].map((product) => product.id);

  function togglePlatform(platform: Platform) {
    edit(setPlatforms)(platforms.includes(platform) ? platforms.filter((item) => item !== platform) : [...platforms, platform]);
  }

  function save(status: SetupStatus) {
    startSaving(async () => {
      const result = await saveSetup(setupId, {
        title,
        slug,
        summary,
        content,
        status,
        platforms,
        productIds: products.map((product) => product.id),
        options: options.map(({ product, note }) => ({ productId: product.id, note })),
      });

      if (result.status === "error") {
        setErrors(result.errors);
        return;
      }

      // Continua na tela, para mostrar o total e a conferência do que foi salvo.
      startTransition(() => {
        setErrors([]);
        setDirty(false);
        if (!setupId) {
          router.replace(`${LIST_HREF}/${result.id}`);
          onCreated?.();
        }
        router.refresh();
      });
    });
  }

  function confirmDelete() {
    if (!setupId) return;
    startDelete(async () => {
      const result = await deleteSetup(setupId);
      if (result.status === "error") {
        setDeleteErrors(result.errors);
        return;
      }
      setDirty(false);
      router.push(LIST_HREF);
      router.refresh();
    });
  }

  return (
    <div className="mt-5 grid gap-5">
      {/* overflow-visible: a lista de sugestões da busca passa da borda do card. */}
      <Card className="grid gap-5 overflow-visible p-[18px]">
        <div>
          <label htmlFor="setup-product" className={LABEL}>
            Produtos ({products.length})
          </label>
          {products.length > 0 && (
            <ol className="mb-2.5 grid gap-1.5">
              {products.map((product, index) => (
                <ProductItem
                  key={product.id}
                  product={product}
                  isFirst={index === 0}
                  isLast={index === products.length - 1}
                  onMove={(offset) => changeProducts(moved(products, index, offset))}
                  onRemove={() => changeProducts(products.filter((item) => item.id !== product.id))}
                />
              ))}
            </ol>
          )}
          <ProductPicker
            // A chave nova limpa a busca depois de cada produto adicionado.
            key={`${products.length}-${options.length}`}
            inputId="setup-product"
            excludeIds={usedIds}
            onSelect={(product) => changeProducts([...products, product])}
          />
          <p className={HINT}>A ordem da lista é a ordem no site. Um kit completo sozinho já vale como setup.</p>
        </div>

        <div>
          <label htmlFor="setup-option" className={LABEL}>
            Opcionais ({options.length})
          </label>
          {options.length > 0 && (
            <ol className="mb-2.5 grid gap-1.5">
              {options.map(({ product, note }, index) => (
                <ProductItem
                  key={product.id}
                  product={product}
                  isFirst={index === 0}
                  isLast={index === options.length - 1}
                  onMove={(offset) => changeOptions(moved(options, index, offset))}
                  onRemove={() => changeOptions(options.filter((item) => item.product.id !== product.id))}
                >
                  <input
                    aria-label={`Observação sobre ${product.name}`}
                    value={note}
                    maxLength={NOTE_MAX_LENGTH}
                    onChange={(event) =>
                      changeOptions(options.map((item) => (item.product.id === product.id ? { ...item, note: event.target.value } : item)))
                    }
                    placeholder="Quando vale a pena. Ex.: outra opção de cockpit, mais firme"
                    className={`${FIELD} h-9`}
                  />
                </ProductItem>
              ))}
            </ol>
          )}
          <ProductPicker
            key={`${products.length}-${options.length}`}
            inputId="setup-option"
            excludeIds={usedIds}
            onSelect={(product) => changeOptions([...options, { product, note: "" }])}
          />
          <p className={HINT}>Outra opção para uma peça ou algo para comprar depois. Aparecem separados no site e não entram no total.</p>
        </div>

        <fieldset>
          <legend className={LABEL}>Funciona em</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {PLATFORM_FILTER_VALUES.map((platform) => (
              <Checkbox key={platform} label={PLATFORM_LABELS[platform]} checked={platforms.includes(platform)} onChange={() => togglePlatform(platform)} />
            ))}
          </div>
          <p className={HINT}>Marque só onde o conjunto inteiro funciona. É o filtro de plataforma do site.</p>
        </fieldset>

        <div>
          <label htmlFor="setup-title" className={LABEL}>
            Título
          </label>
          <input
            id="setup-title"
            value={title}
            maxLength={TITLE_MAX_LENGTH}
            onChange={(event) => edit(setTitle)(event.target.value)}
            placeholder="Primeiro direct drive para PC"
            className={`${FIELD} h-10`}
          />
          <p className={HINT}>Evite pôr o preço no título: o total muda sozinho e o site já separa por orçamento.</p>
        </div>

        <div>
          <label htmlFor="setup-summary" className={LABEL}>
            Resumo <span className="font-normal text-muted">(opcional)</span>
          </label>
          <textarea
            id="setup-summary"
            value={summary}
            rows={2}
            maxLength={SUMMARY_MAX_LENGTH}
            onChange={(event) => edit(setSummary)(event.target.value)}
            placeholder="Para quem é, em uma ou duas frases."
            className={`${FIELD} resize-y py-2 leading-[1.6]`}
          />
          <p className={`${HINT} text-right tabular-nums`}>
            {summary.length} / {SUMMARY_MAX_LENGTH}
          </p>
        </div>

        <div>
          <label htmlFor="setup-slug" className={LABEL}>
            Endereço no site <span className="font-normal text-muted">(opcional)</span>
          </label>
          <input
            id="setup-slug"
            value={slug}
            maxLength={SLUG_MAX_LENGTH}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => edit(setSlug)(event.target.value)}
            placeholder="primeiro-direct-drive-para-pc"
            className={`${FIELD} h-10 font-mono`}
          />
          <p className={HINT}>
            {setupId
              ? "Mudar o endereço quebra os links já divulgados."
              : "Letras minúsculas sem acento, números e hífens. Vazio: é criado a partir do título."}
          </p>
        </div>
      </Card>

      <div>
        <h2 className={LABEL}>
          Por que este setup <span className="font-normal text-muted">(opcional)</span>
        </h2>
        <RichTextEditor label="Por que este setup" initialHtml={initial.content} onChange={edit(setContent)} />
      </div>

      {errors.length > 0 && <ErrorAlert title="Não foi possível salvar o setup" messages={errors} />}

      <div className="flex flex-wrap items-center gap-2">
        {published ? (
          <>
            <Button disabled={saving || !dirty} onClick={() => save("Published")}>
              {saving ? "Salvando…" : "Salvar"}
            </Button>
            <Button variant="secondary" disabled={saving} onClick={() => save("Draft")}>
              Voltar para rascunho
            </Button>
          </>
        ) : (
          <>
            <Button disabled={saving} onClick={() => save("Published")}>
              {saving ? "Salvando…" : "Publicar"}
            </Button>
            <Button variant="secondary" disabled={saving || !dirty} onClick={() => save("Draft")}>
              Salvar rascunho
            </Button>
          </>
        )}
        <ButtonLink href={LIST_HREF} variant="secondary">
          Voltar à lista
        </ButtonLink>
        <span role="status" className="text-xs text-muted">
          {setupId && `${SETUP_STATUS_LABELS[initial.status]}. `}
          {dirty ? "Alterações não salvas." : setupId ? "Tudo salvo." : ""}
        </span>
        {setupId && (
          <Button variant="danger-outline" className="ml-auto" disabled={saving} onClick={() => setConfirmingDelete(true)}>
            Excluir setup
          </Button>
        )}
      </div>

      <Dialog
        open={confirmingDelete}
        title="Excluir este setup?"
        onClose={() => !deleting && setConfirmingDelete(false)}
        actions={
          <>
            <Button variant="secondary" disabled={deleting} onClick={() => setConfirmingDelete(false)}>
              Cancelar
            </Button>
            <Button variant="danger" disabled={deleting} onClick={confirmDelete}>
              {deleting ? "Excluindo…" : "Excluir"}
            </Button>
          </>
        }
      >
        <p>Ele sai do site e o texto é apagado. Os produtos continuam no catálogo.</p>
        {deleteErrors.length > 0 && (
          <div className="mt-3">
            <ErrorAlert title="Não foi possível excluir" messages={deleteErrors} />
          </div>
        )}
      </Dialog>
    </div>
  );
}

/** A lista com o item uma posição acima (-1) ou abaixo (1). */
function moved<T>(items: T[], index: number, offset: number): T[] {
  const next = [...items];
  [next[index], next[index + offset]] = [next[index + offset], next[index]];
  return next;
}

type ProductItemProps = {
  product: ProductRow;
  isFirst: boolean;
  isLast: boolean;
  onMove: (offset: number) => void;
  onRemove: () => void;
  /** Campos embaixo do produto. */
  children?: ReactNode;
};

/** Produto escolhido, com os botões de ordem e de remover. */
function ProductItem({ product, isFirst, isLast, onMove, onRemove, children }: ProductItemProps) {
  return (
    <li className="grid gap-2 rounded-lg border border-line p-[7px]">
      <div className="flex items-center gap-2.5">
        <ProductThumbnail src={product.imageUrl && formatImageLink(product.imageUrl)} alt="" size={46} height={40} fit="contain" />
        <span className="min-w-0 flex-1">
          <b className="block text-sm font-semibold">{product.name}</b>
          <span className="block break-all font-mono text-xs text-muted">{product.sku}</span>
        </span>
        {!product.isActive && <Tag tone="warn">Desativado</Tag>}
        <Tag>{PRODUCT_TYPE_LABELS[product.productType]}</Tag>
        <span className="flex">
          <IconButton label={`Mover ${product.name} para cima`} disabled={isFirst} onClick={() => onMove(-1)}>
            <ArrowUp aria-hidden strokeWidth={1.75} />
          </IconButton>
          <IconButton label={`Mover ${product.name} para baixo`} disabled={isLast} onClick={() => onMove(1)}>
            <ArrowDown aria-hidden strokeWidth={1.75} />
          </IconButton>
          <IconButton label={`Remover ${product.name}`} onClick={onRemove}>
            <X aria-hidden strokeWidth={1.75} />
          </IconButton>
        </span>
      </div>
      {children}
    </li>
  );
}
