import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    serverActions: {
      // A importação do catálogo envia a planilha por Server Action; o limite
      // acompanha o MAX_FILE_SIZE do CatalogController (20 MB) com folga para
      // o restante do corpo multipart.
      bodySizeLimit: "21mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
