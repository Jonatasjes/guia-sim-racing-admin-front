import { permanentRedirect } from "next/navigation";

// A página virou "Planilha do catálogo" (importar e exportar); links antigos continuam funcionando.
export default function OldImportCatalogPage() {
  permanentRedirect("/admin/catalogo/planilha");
}
