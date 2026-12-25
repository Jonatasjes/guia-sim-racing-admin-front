"use server";

import { getAccessError } from "@/lib/auth/session";
import { getSoldByNames } from "@/lib/prices/queries";

/** Vendedores já usados no marketplace, para sugerir ao lançar um preço. Em caso de erro, não sugere nada. */
export async function listSoldBy(sellerId: string): Promise<string[]> {
  // Server Actions são endpoints públicos: a checagem precisa estar aqui também.
  if (await getAccessError()) return [];

  const result = await getSoldByNames(sellerId);
  return result.status === "ok" ? result.data : [];
}
