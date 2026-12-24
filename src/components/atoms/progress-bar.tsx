/** Barra de progresso sem porcentagem, para operações que não informam o andamento. */
export function ProgressBar({ label }: { label: string }) {
  return (
    <div role="progressbar" aria-label={label} className="h-[5px] overflow-hidden rounded-lg bg-line">
      <i className="block h-full w-2/5 animate-indeterminate bg-foreground motion-reduce:animate-none" />
    </div>
  );
}
