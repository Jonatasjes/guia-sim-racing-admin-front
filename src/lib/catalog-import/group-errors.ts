import type { ErrorGroupItem } from "@/components/molecules";

export type CatalogErrorGroup = {
  /** Nome da aba, ou "Geral" para erros que não são de uma aba. */
  title: string;
  items: ErrorGroupItem[];
};

export const GENERAL_GROUP = "Geral";

// Formatos das mensagens da API em pt-BR (ResourceMessagesException.resx):
//   "Aba Pedals, linha 40: o valor ... não é válido para o campo Composition."
//   "Aba Pedals: a coluna Composition não foi encontrada."
//   "A aba Pedals não foi encontrada na planilha."
const WITH_LINE = /^Aba (.+?), linha (\d+): ([\s\S]+)$/;
const SHEET_ONLY = /^Aba (.+?): ([\s\S]+)$/;
const SHEET_MISSING = /^A aba (.+?) não foi encontrada/;

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Agrupa os erros da importação por aba, com as linhas em ordem. Erros que não
 * citam uma aba (ex.: "Selecione a planilha") ficam no grupo "Geral", que vem primeiro.
 */
export function groupCatalogErrors(messages: string[]): CatalogErrorGroup[] {
  const groups = new Map<string, ErrorGroupItem[]>();

  const add = (title: string, item: ErrorGroupItem) => {
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title)!.push(item);
  };

  for (const message of messages) {
    const withLine = WITH_LINE.exec(message);
    const sheetOnly = withLine ? null : SHEET_ONLY.exec(message);
    const sheetMissing = withLine || sheetOnly ? null : SHEET_MISSING.exec(message);

    if (withLine) add(withLine[1], { line: Number(withLine[2]), message: capitalize(withLine[3]) });
    else if (sheetOnly) add(sheetOnly[1], { message: capitalize(sheetOnly[2]) });
    else if (sheetMissing) add(sheetMissing[1], { message });
    else add(GENERAL_GROUP, { message });
  }

  return [...groups.entries()]
    .map(([title, items]) => ({
      title,
      // Sem linha (erro da aba toda) primeiro; depois em ordem de linha.
      items: [...items].sort((a, b) => (a.line ?? 0) - (b.line ?? 0)),
    }))
    .sort((a, b) => Number(b.title === GENERAL_GROUP) - Number(a.title === GENERAL_GROUP));
}
