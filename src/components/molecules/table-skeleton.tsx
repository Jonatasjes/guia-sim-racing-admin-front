import { Skeleton } from "@/components/atoms";

/** Linhas cinzas no lugar de uma tabela que está carregando. */
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Carregando">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="grid grid-cols-[2fr_1fr_1fr] gap-3 border-b border-line px-3.5 py-2.5 last:border-0">
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
        </div>
      ))}
    </div>
  );
}
