import { Box } from "lucide-react";
import Image from "next/image";

type ProductThumbnailProps = {
  src: string | null;
  alt: string;
  /** Largura em px; a altura segue `height` ou fica igual (quadrado). */
  size?: number;
  height?: number;
  /** "cover" corta para preencher (listagem); "contain" mostra a imagem inteira (fichas). */
  fit?: "cover" | "contain";
};

/** Miniatura do produto ou da peça, com um ícone no lugar quando não há imagem. */
export function ProductThumbnail({ src, alt, size = 38, height, fit = "cover" }: ProductThumbnailProps) {
  const h = height ?? size;

  return (
    <span
      style={{ width: size, height: h }}
      className="grid shrink-0 place-items-center overflow-hidden rounded-[7px] border border-line bg-sub text-muted"
    >
      {src ? (
        // As imagens podem vir de qualquer domínio ou da pasta public; sem otimização para não
        // depender de configurar cada domínio em images.remotePatterns.
        <Image src={src} alt={alt} width={size} height={h} unoptimized className={`size-full ${fit === "cover" ? "object-cover" : "object-contain"}`} />
      ) : (
        <Box aria-hidden className="size-[45%] max-h-[21px] max-w-[21px]" strokeWidth={1.75} />
      )}
    </span>
  );
}
