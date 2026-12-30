import { COMPONENT_TYPE_LABELS, PLATFORM_LABELS } from "@/lib/products/labels";
import type { ApiSetupIssue, SetupIssue } from "@/types/setup";

const list = new Intl.ListFormat("pt-BR", { type: "disjunction" });

const MISSING_PART: Partial<Record<NonNullable<ApiSetupIssue["componentType"]>, string>> = {
  WheelBase: "Falta uma base: nenhum produto do setup tem.",
  SteeringWheel: "Falta um volante: nenhum produto do setup tem.",
  Pedal: "Faltam os pedais: nenhum produto do setup tem.",
};

/** Aviso da API em português, com o link de onde resolver. */
export function toIssue(issue: ApiSetupIssue, productNames: Map<string, string>): SetupIssue {
  const id = issue.productId ?? "";
  const name = productNames.get(id) ?? "Um produto";
  // Num kit, a peça diz qual parte dele tem o problema.
  const part = issue.componentType ? ` (${COMPONENT_TYPE_LABELS[issue.componentType].toLowerCase()})` : "";
  const product = { href: `/admin/produtos/${id}`, label: "Ver produto" };

  switch (issue.type) {
    case "MissingPart":
      return { message: (issue.componentType && MISSING_PART[issue.componentType]) ?? "Falta uma peça no setup.", link: null };
    case "NoPrice":
      return { message: `${name} está sem preço atual, então o setup aparece sem o total.`, link: { href: `/admin/precos/${id}`, label: "Lançar preço" } };
    case "MissingRequired":
      return { message: `${name}${part} só funciona com ${issue.requiredName ?? "outra peça"}, que não está no setup.`, link: product };
    case "PlatformNotSupported":
      return {
        message: `${name}${part} não tem compatibilidade cadastrada para ${list.format((issue.platforms ?? []).map((platform) => PLATFORM_LABELS[platform]))}.`,
        link: product,
      };
    default:
      return { message: `${name}${part} não tem compatibilidade cadastrada com o resto do setup.`, link: product };
  }
}
