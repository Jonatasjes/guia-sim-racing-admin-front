/** Linha da lista de pendências: produto ou peça, já no formato da tela. */
export type PendingRow = {
  id: string;
  href: string;
  name: string;
  sku: string;
  typeLabel: string;
  statusLabel: string;
  imageUrl: string | null;
};

export type PendingPage = { page: number; pageSize: number; totalCount: number; items: PendingRow[] };
