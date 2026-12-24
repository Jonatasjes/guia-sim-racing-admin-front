import { ChevronLeft, ChevronRight } from "lucide-react";

import { Select } from "@/components/atoms";

type PaginationProps = {
  page: number;
  pageSize: number;
  totalCount: number;
  pageSizeOptions: number[];
  disabled?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

const arrowClass =
  "grid place-items-center rounded-md border border-line bg-surface px-[9px] py-1.5 text-foreground hover:bg-sub disabled:cursor-not-allowed disabled:opacity-50";

/** Rodapé de tabela: faixa exibida, itens por página e navegação entre páginas. */
export function Pagination({
  page,
  pageSize,
  totalCount,
  pageSizeOptions,
  disabled = false,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const pages = Math.max(1, Math.ceil(totalCount / pageSize));
  const first = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, totalCount);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line px-3.5 py-3 text-xs text-muted">
      <span>
        Mostrando {first}–{last} de {totalCount}
      </span>
      <div className="flex items-center gap-1.5">
        <Select
          aria-label="Itens por página"
          value={pageSize}
          disabled={disabled}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
        >
          {pageSizeOptions.map((option) => (
            <option key={option} value={option}>
              {option} por página
            </option>
          ))}
        </Select>
        <button type="button" aria-label="Página anterior" className={arrowClass} disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft aria-hidden className="size-[15px]" strokeWidth={1.75} />
        </button>
        <span>
          Página {Math.min(page, pages)} de {pages}
        </span>
        <button type="button" aria-label="Próxima página" className={arrowClass} disabled={disabled || page >= pages} onClick={() => onPageChange(page + 1)}>
          <ChevronRight aria-hidden className="size-[15px]" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
