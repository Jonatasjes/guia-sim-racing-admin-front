import type { ReactNode } from "react";

import { NumberBadge } from "@/components/atoms";

export type Rule = { title: string; description: ReactNode };

/** Lista numerada de regras curtas (título em destaque e explicação). */
export function RuleList({ rules }: { rules: Rule[] }) {
  return (
    <ol className="m-0 list-none px-[19px] pb-[5px]">
      {rules.map((rule, index) => (
        <li key={rule.title} className="flex gap-2.5 border-t border-line py-3 text-[13px]">
          <NumberBadge value={index + 1} />
          <div>
            <b className="font-semibold">{rule.title}</b>
            <p className="mt-0.5 text-muted">{rule.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
