import type { ReactNode } from "react";

import { Card } from "@/components/atoms";

type StatePanelProps = {
  icon: ReactNode;
  title: string;
  description: string;
  actions?: ReactNode;
};

/** Painel centralizado para página que não pôde ser mostrada (não encontrado, erro). */
export function StatePanel({ icon, title, description, actions }: StatePanelProps) {
  return (
    <Card className="p-[38px] text-center [&>svg]:mx-auto [&>svg]:size-[18px] [&>svg]:text-muted">
      {icon}
      <h1 className="mb-2 mt-2.5 text-[25px] font-[650] tracking-[-0.04em]">{title}</h1>
      <p className="text-muted">{description}</p>
      {actions && <div className="mt-[15px] flex flex-wrap justify-center gap-2">{actions}</div>}
    </Card>
  );
}
