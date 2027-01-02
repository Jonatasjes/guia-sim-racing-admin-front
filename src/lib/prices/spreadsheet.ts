import type { SheetRow } from "@/types/price";

import { parsePrice } from "./format";

type Cell = { text: string; href: string | null };
type Column = "store" | "soldBy" | "cash" | "installment" | "count" | "url" | "affiliateUrl";

const REQUIRED: Partial<Record<Column, string>> = { store: "Store", cash: "Cash Price", url: "Product Link" };

/** Vale a primeira regra que bater: "Affiliate Link" também tem "link", e "Installment Price" também tem "price". */
const COLUMN_RULES: [Column, RegExp][] = [
  ["affiliateUrl", /afili|affil/],
  ["url", /link|url/],
  ["count", /number|numero|n[ºo°.]\s|qtd|quant|vezes|^parcelas$|^installments$/],
  ["installment", /installment|parcela/],
  ["cash", /cash|vista|pix|price|preco/],
  ["soldBy", /seller|vend/],
  ["store", /store|loja/],
];

export type ParsedSheet = { rows: SheetRow[]; error: null } | { rows: null; error: string };

/**
 * Lê a tabela copiada de uma planilha. O HTML da área de transferência traz o endereço por trás de textos
 * como "View listing"; o texto puro só serve quando ele não vem.
 */
export function parseSheet(html: string, text: string): ParsedSheet {
  const table = (html && readHtml(html)) || readText(text);
  const [first, ...rest] = table;
  if (!first) return { rows: null, error: "Não encontrei uma tabela no que foi colado." };

  const columns = first.map((cell) => columnOf(cell.text));
  if (columns.filter(Boolean).length < 2) return { rows: null, error: "Copie a tabela com o cabeçalho (Store, Seller, Cash Price…)." };

  const missing = Object.entries(REQUIRED).filter(([column]) => !columns.includes(column as Column));
  if (missing.length > 0) return { rows: null, error: `Faltam colunas na tabela: ${missing.map(([, name]) => name).join(", ")}.` };

  const rows = rest
    .map((cells, index) => ({ cells, line: index + 2 }))
    .filter(({ cells }) => cells.some((cell) => cell.text || cell.href))
    .map(({ cells, line }) => toRow(line, (column) => cells[columns.indexOf(column)] ?? EMPTY));

  return rows.length > 0 ? { rows, error: null } : { rows: null, error: "A tabela só tem o cabeçalho. Copie as linhas também." };
}

const EMPTY: Cell = { text: "", href: null };

function toRow(line: number, get: (column: Column) => Cell): SheetRow {
  // O asterisco no fim do nome é só uma marcação da planilha.
  const soldBy = clean(get("soldBy").text).replace(/[\s*]+$/, "");
  const url = toUrl(get("url"));
  const cash = readValue(get("cash"));
  const installment = readValue(get("installment"));
  const countText = clean(get("count").text).replace(/x$/i, "").trim();
  const count = /^[1-9]\d?$/.test(countText) ? Number(countText) : null;

  const row = {
    line,
    store: clean(get("store").text),
    soldBy,
    url: url ?? "",
    // Um texto que não é link segue para a API, que devolve o erro.
    affiliateUrl: toUrl(get("affiliateUrl")) ?? (clean(get("affiliateUrl").text) || null),
    cashPrice: cash.value,
    // A planilha traz o valor da parcela; a API guarda o total. Conta em centavos para não errar na soma.
    installmentPrice: installment.value && count ? (Math.round(installment.value * 100) * count) / 100 : null,
    installmentCount: installment.value && count ? count : null,
    // A planilha não tem essas colunas.
    isInternational: null,
    note: null,
  };

  if (!url) {
    const label = clean(get("url").text);
    return { ...row, skipped: label ? `Sem link: a célula só tem o texto “${label}”.` : "Sem link.", errors: [] };
  }
  if (!cash.text) return { ...row, skipped: "Sem preço à vista.", errors: [] };

  const errors: string[] = [];
  if (!cash.value) errors.push(`Não entendi o preço à vista “${cash.text}”.`);
  if (installment.text && !installment.value) errors.push(`Não entendi a parcela “${installment.text}”.`);
  if (countText && !count) errors.push(`Número de parcelas inválido: “${countText}”.`);
  if (Boolean(installment.text) !== Boolean(countText)) errors.push("Preencha a parcela e a quantidade juntas.");

  return { ...row, skipped: null, errors };
}

/** Um traço na planilha é o mesmo que vazio. */
const clean = (text: string) => (/^[-–—]*$/.test(text.trim()) ? "" : text.trim());

function readValue(cell: Cell) {
  const text = clean(cell.text);
  // Planilha em inglês: "3,249.00" ou "3,249". O preço tem no máximo 2 casas, então 3 dígitos são milhar.
  const plain = text.replace(/R\$|\s/g, "");
  return { text, value: parsePrice(/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(plain) ? plain.replaceAll(",", "") : text) };
}

function columnOf(title: string): Column | null {
  const name = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  return COLUMN_RULES.find(([, rule]) => rule.test(name))?.[0] ?? null;
}

function toUrl({ text, href }: Cell) {
  // O endereço escrito na célula vale mais que o link que a planilha monta em volta dele.
  const raw = [text.trim(), href?.trim() ?? ""].find((value) => /^https?:\/\/\S+$/i.test(value));
  if (!raw || !URL.canParse(raw)) return null;

  // Alguns aplicativos do Google trocam o link por um redirecionamento.
  const url = new URL(raw);
  return /(^|\.)google\.com$/.test(url.hostname) && url.pathname === "/url" ? (url.searchParams.get("q") ?? raw) : raw;
}

function readHtml(html: string): Cell[][] | null {
  const table = new DOMParser().parseFromString(html, "text/html").querySelector("table");
  if (!table) return null;

  return Array.from(table.rows, (row) =>
    Array.from(row.cells, (cell) => ({
      text: (cell.textContent ?? "").replace(/\s+/g, " ").trim(),
      // O Google Sheets pode guardar o endereço num atributo da célula em vez de num <a>.
      href: cell.querySelector("a[href]")?.getAttribute("href") ?? cell.getAttribute("data-sheets-hyperlink"),
    })),
  );
}

const readText = (text: string): Cell[][] =>
  text.trim() === "" ? [] : text.replace(/\r?\n$/, "").split(/\r?\n/).map((line) => line.split("\t").map((cell) => ({ text: cell.trim(), href: null })));
