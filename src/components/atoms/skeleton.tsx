/** Bloco cinza que pulsa no lugar de um conteúdo que ainda está carregando. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-[5px] bg-sub ${className}`} />;
}
