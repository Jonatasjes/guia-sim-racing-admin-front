import { Download } from "lucide-react";
import type { ComponentProps } from "react";

import { buttonClassName, type ButtonVariant } from "./button";

type DownloadLinkProps = Omit<ComponentProps<"a">, "download"> & { variant?: ButtonVariant };

/**
 * Link de download com cara de botão. É um <a> comum (não o Link do Next): o arquivo vem de uma
 * rota do servidor e o navegador baixa em vez de navegar.
 */
export function DownloadLink({ variant = "secondary", className = "", children, ...props }: DownloadLinkProps) {
  return (
    <a download className={`${buttonClassName(variant)} w-fit ${className}`} {...props}>
      <Download aria-hidden strokeWidth={1.75} />
      {children}
    </a>
  );
}
