"use client";

import { ChevronRight, CircleCheck } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button, Tag } from "@/components/atoms";
import { EmptyState, Pagination, ProductThumbnail } from "@/components/molecules";
import type { PendingKey } from "@/lib/catalog/pending";
import type { PendingPage } from "@/types/pending";

type PendingListProps = {
  tab: PendingKey;
  /** "Produto" ou "Peça", no cabeçalho da primeira coluna. */
  itemLabel: string;
  data: PendingPage;
};

/** Lista paginada de uma aba de pendências. A página fica na URL, junto com a aba. */
export function PendingList({ tab, itemLabel, data }: PendingListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  function goTo(page: number) {
    const query = new URLSearchParams({ aba: tab });
    if (page > 1) query.set("pagina", String(page));
    startTransition(() => router.replace(`${pathname}?${query}`, { scroll: false }));
  }

  if (data.items.length === 0) {
    return data.totalCount > 0 ? (
      <EmptyState
        icon={<CircleCheck aria-hidden strokeWidth={1.75} />}
        title="Esta página não tem itens"
        description="A lista ficou menor que o número da página."
        action={
          <Button variant="secondary" onClick={() => goTo(1)}>
            Ir para a primeira página
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<CircleCheck aria-hidden strokeWidth={1.75} className="text-success" />}
        title="Nada pendente aqui"
        description="Todos os itens do catálogo estão completos nesse ponto."
      />
    );
  }

  return (
    <>
      <div className={`overflow-x-auto transition-opacity ${pending ? "opacity-60" : ""}`}>
        <table className="w-full border-collapse whitespace-nowrap text-xs">
          <thead>
            <tr className="bg-sub text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-2 [&>th]:py-2.5 [&>th]:font-medium">
              <th className="pl-3.5!">{itemLabel}</th>
              <th>Tipo</th>
              <th>Status</th>
              <th className="pr-3!">
                <span className="sr-only">Abrir</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((row) => (
              <tr key={row.id} className="hover:bg-background [&:not(:last-child)>td]:border-b [&>td]:border-line [&>td]:px-2 [&>td]:py-2.5">
                <td className="pl-3.5!">
                  <div className="flex items-center gap-[9px]">
                    <ProductThumbnail src={row.imageUrl} alt={row.name} fit="contain" />
                    <div>
                      <Link href={row.href} className="block max-w-[420px] whitespace-normal text-sm font-semibold leading-[1.3] hover:underline">
                        {row.name}
                      </Link>
                      <span className="mt-0.5 block font-mono text-xs text-muted">{row.sku}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <Tag>{row.typeLabel}</Tag>
                </td>
                <td>
                  <Tag>{row.statusLabel}</Tag>
                </td>
                <td className="pr-3! text-right">
                  <Link
                    href={row.href}
                    aria-label={`Abrir ${row.name}`}
                    className="inline-grid place-items-center rounded-md p-1 text-muted hover:bg-sub hover:text-foreground"
                  >
                    <ChevronRight aria-hidden className="size-4" strokeWidth={1.75} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        totalCount={data.totalCount}
        pageSizeOptions={[data.pageSize]}
        disabled={pending}
        onPageChange={goTo}
        onPageSizeChange={() => goTo(1)}
      />
    </>
  );
}
