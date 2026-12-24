import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
};

/** Aviso centralizado no lugar de uma lista vazia. */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="px-[18px] py-[55px] text-center text-muted [&>svg]:mx-auto [&>svg]:size-[18px]">
      {icon}
      <h2 className="mb-1.5 mt-3 text-[17px] font-[650] tracking-[-0.025em] text-foreground">{title}</h2>
      <p>{description}</p>
      {action && <div className="mt-[15px]">{action}</div>}
    </div>
  );
}
