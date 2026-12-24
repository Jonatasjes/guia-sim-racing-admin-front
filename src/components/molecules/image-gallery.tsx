"use client";

import { Box, ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type ImageGalleryProps = {
  images: string[];
  alt: string;
  /** Substitui o "Imagem X de Y" embaixo (ex.: "Usando as imagens dos componentes"). */
  note?: string;
};

/** Galeria com miniaturas na lateral e a imagem escolhida em destaque. */
export function ImageGallery({ images, alt, note }: ImageGalleryProps) {
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, Math.max(images.length - 1, 0));
  const current = images[index];

  return (
    <div>
      <div className="grid grid-cols-[42px_minmax(0,1fr)] gap-2.5 lg:grid-cols-[54px_minmax(0,1fr)]">
        <div className="flex max-h-[290px] flex-col gap-2 overflow-y-auto">
          {images.map((url, position) => (
            <button
              key={`${url}-${position}`}
              type="button"
              aria-label={`Imagem ${position + 1}`}
              aria-pressed={position === index}
              onClick={() => setSelected(position)}
              className={`grid h-[39px] w-[42px] shrink-0 place-items-center overflow-hidden rounded-[7px] bg-sub p-[3px] lg:h-[51px] lg:w-[54px] ${
                position === index ? "border-2 border-foreground" : "border border-line"
              }`}
            >
              <Image src={url} alt="" width={54} height={51} unoptimized className="size-full object-contain" />
            </button>
          ))}
        </div>
        <div className="relative grid h-[240px] place-items-center overflow-hidden rounded-[11px] border border-line bg-[radial-gradient(ellipse_at_50%_28%,#e4e4e7,#c5c5ca_75%)] lg:h-[290px] dark:bg-[radial-gradient(ellipse_at_50%_26%,#44444b,#222227_76%)]">
          {current ? (
            <Image src={current} alt={alt} fill unoptimized sizes="(min-width: 1024px) 560px, 100vw" className="object-contain p-3" />
          ) : (
            <Box aria-hidden className="size-12 text-muted" strokeWidth={1.25} />
          )}
        </div>
      </div>
      <p className="ml-[52px] mt-2 flex items-center gap-1.5 text-xs text-muted lg:ml-16">
        <ImageIcon aria-hidden className="size-3.5" strokeWidth={1.75} />
        {note ?? (images.length ? `Imagem ${index + 1} de ${images.length}` : "Sem imagens")}
      </p>
    </div>
  );
}
