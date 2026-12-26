import { Info } from "lucide-react";

import { Card, Chip, Heading } from "@/components/atoms";
import { RuleList, type Rule } from "@/components/molecules";

const RULES: Rule[] = [
  { title: "Tudo ou nada", description: "Se houver qualquer erro, nada será salvo." },
  { title: "SKU é a chave", description: "Alterar o SKU cria outro produto." },
  { title: "Células vazias", description: "Uma célula vazia apaga o valor existente." },
  {
    title: "Itens e compatibilidades",
    description: "Itens retirados da planilha permanecem no banco. Compatibilidades retiradas são removidas.",
  },
  {
    title: "Imagens",
    description: (
      <>
        Em <code className="font-mono">ImageUrls</code>, separe os links por <code className="font-mono">;</code>. O
        primeiro será a imagem principal. Sem a coluna na aba, as imagens já cadastradas são mantidas.
      </>
    ),
  },
];

export const REQUIRED_SHEETS = [
  "WheelBases",
  "SteeringWheels",
  "Pedals",
  "Shifters",
  "Handbrakes",
  "Accessories",
  "Cockpits",
  "Seats",
  "MonitorStands",
  "Products",
  "ProductComponents",
  "Compatibility",
];

/** Coluna lateral da importação: regras que mais causam problema e as abas obrigatórias. */
export function ImportGuide() {
  return (
    <aside className="grid gap-[18px] max-lg:grid-cols-2 max-sm:grid-cols-1">
      <Card aria-labelledby="import-rules-title">
        <div className="flex items-center gap-[9px] px-[19px] pb-3 pt-[19px]">
          <Info aria-hidden className="size-[18px] text-muted" strokeWidth={1.75} />
          <Heading level={2} id="import-rules-title">
            Antes de importar
          </Heading>
        </div>
        <RuleList rules={RULES} />
      </Card>

      <Card aria-labelledby="required-sheets-title" className="px-[19px] py-[17px]">
        <Heading level={2} size="base" id="required-sheets-title">
          Abas obrigatórias
        </Heading>
        <div className="mt-3 flex flex-wrap gap-[5px]">
          {REQUIRED_SHEETS.map((sheet) => (
            <Chip key={sheet}>{sheet}</Chip>
          ))}
        </div>
      </Card>
    </aside>
  );
}
