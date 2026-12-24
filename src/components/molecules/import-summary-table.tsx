import type { ImportSummary } from "@/types/catalog-import";

export type ImportSummaryRow = {
  label: string;
  summary?: ImportSummary;
};

/** Tabela com quantos registros foram criados, atualizados e removidos em cada tabela. */
export function ImportSummaryTable({ rows }: { rows: ImportSummaryRow[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <table className="w-full border-collapse text-sm max-sm:text-xs">
        <thead>
          <tr className="bg-sub text-xs text-muted">
            <th className="border-b border-line px-3 py-2.5 text-left font-medium">Registros</th>
            <th className="border-b border-line px-3 py-2.5 text-right font-medium">Criados</th>
            <th className="border-b border-line px-3 py-2.5 text-right font-medium">Atualizados</th>
            <th className="border-b border-line px-3 py-2.5 text-right font-medium">Removidos</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, summary }) => (
            <tr key={label} className="[&:not(:last-child)>td]:border-b [&>td]:border-line">
              <td className="px-3 py-2.5 text-left">{label}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{summary?.created ?? 0}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{summary?.updated ?? 0}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{summary?.removed ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
