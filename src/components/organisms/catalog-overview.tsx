import { ArrowRight, CalendarClock, Box, ImageOff, Link2, Puzzle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ButtonLink, Card, Heading } from "@/components/atoms";
import { BarList, StatTile } from "@/components/molecules";
import { COMPATIBILITY_RESULT_GROUPS } from "@/lib/products/compatibility";
import type { CatalogSummary } from "@/types/catalog-summary";

// Marcas além destas aparecem como "e mais N marcas", com link para a listagem.
const TOP_BRANDS = 8;

const formatImportDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));

function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <Card className="p-[19px_21px]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Heading level={2} size="base">
          {title}
        </Heading>
        {aside}
      </div>
      {children}
    </Card>
  );
}

/** Painel inicial do admin: totais, produtos por tipo e por marca e a última importação. */
export function CatalogOverview({ summary }: { summary: CatalogSummary }) {
  const byType = COMPATIBILITY_RESULT_GROUPS.map((group) => ({
    label: group.label,
    value: summary.productsByType.find((item) => item.productType === group.type)?.count ?? 0,
    href: `/admin/produtos?tipos=${group.type}`,
  }));
  const brands = summary.productsByBrand.slice(0, TOP_BRANDS).map((item) => ({
    label: item.brand,
    value: item.count,
    href: `/admin/produtos?marcas=${encodeURIComponent(item.brand)}`,
  }));
  const otherBrands = summary.productsByBrand.length - brands.length;

  return (
    <div className="mt-[27px] grid gap-[18px]">
      <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <StatTile label="Produtos" value={summary.totalProducts} icon={<Box aria-hidden strokeWidth={1.75} />} href="/admin/produtos" hint="Ver a listagem" />
        <StatTile label="Componentes" value={summary.totalComponents} icon={<Puzzle aria-hidden strokeWidth={1.75} />} href="/admin/componentes" hint="Ver as peças" />
        <StatTile
          label="Compatibilidades"
          value={summary.totalCompatibilities}
          icon={<Link2 aria-hidden strokeWidth={1.75} />}
          href="/admin/compatibilidade"
          hint="Testar compatibilidade"
        />
        <StatTile
          label="Sem imagem"
          value={summary.productsWithoutImages}
          icon={<ImageOff aria-hidden strokeWidth={1.75} />}
          tone={summary.productsWithoutImages > 0 ? "warn" : "default"}
          href="/admin/pendencias?aba=sem-imagem"
          hint="Ver as pendências do catálogo"
        />
      </div>

      <div className="grid items-start gap-[18px] lg:grid-cols-3">
        <Panel title="Produtos por tipo">
          <BarList items={byType} unit="produtos" />
        </Panel>

        <Panel title="Produtos por marca" aside={<span className="text-xs text-muted">{summary.productsByBrand.length} marcas</span>}>
          {brands.length ? (
            <>
              <BarList items={brands} unit="produtos" />
              {otherBrands > 0 && (
                <Link href="/admin/produtos" className="mt-4 inline-flex items-center gap-1 text-sm text-muted hover:text-foreground">
                  e mais {otherBrands} {otherBrands === 1 ? "marca" : "marcas"}
                  <ArrowRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                </Link>
              )}
            </>
          ) : (
            <p className="text-sm text-muted">Nenhum produto cadastrado.</p>
          )}
        </Panel>

        <Panel title="Última importação">
          <div className="flex items-start gap-3">
            <span className="grid size-[38px] shrink-0 place-items-center rounded-[10px] border border-line bg-sub text-muted">
              <CalendarClock aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            {summary.lastImportAt ? (
              <div>
                <p className="font-semibold">
                  <time dateTime={summary.lastImportAt}>{formatImportDate(summary.lastImportAt)}</time>
                </p>
                <p className="mt-0.5 text-xs text-muted">Horário de Brasília</p>
              </div>
            ) : (
              <div>
                <p className="font-semibold">Nenhuma importação registrada</p>
                <p className="mt-0.5 text-xs text-muted">A data passa a aparecer depois da próxima importação da planilha.</p>
              </div>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
            <ButtonLink href="/admin/catalogo/importar">Importar catálogo</ButtonLink>
            <ButtonLink href="/admin/compatibilidade" variant="secondary">
              Testar compatibilidade
            </ButtonLink>
          </div>
        </Panel>
      </div>
    </div>
  );
}
