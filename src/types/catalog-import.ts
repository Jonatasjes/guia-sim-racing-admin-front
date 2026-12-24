import type { components } from "@/lib/api/schema";

export type ImportCatalogResult =
  components["schemas"]["ResponseImportCatalogJson"];

export type ImportSummary = components["schemas"]["ResponseImportSummaryJson"];

export type ImportCatalogState =
  | { status: "idle" }
  | { status: "success"; result: ImportCatalogResult }
  | { status: "error"; errors: string[] };
