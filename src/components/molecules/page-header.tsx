import type { ReactNode } from "react";

import { Heading, Text } from "@/components/atoms";

import { Breadcrumb } from "./breadcrumb";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** Trilha acima do título, sem o título em si no fim (ele é acrescentado). */
  breadcrumb?: string[];
  /** Conteúdo à direita do título (ex.: um contador). */
  aside?: ReactNode;
};

/** Trilha, título da página e descrição. */
export function PageHeader({ title, description, breadcrumb, aside }: PageHeaderProps) {
  return (
    <div>
      {breadcrumb && <Breadcrumb items={[...breadcrumb, title]} />}
      <div className="mb-[9px] flex items-center justify-between gap-3.5">
        <Heading>{title}</Heading>
        {aside}
      </div>
      {description && (
        <Text size="base" muted className="max-w-[850px] leading-relaxed">
          {description}
        </Text>
      )}
    </div>
  );
}
