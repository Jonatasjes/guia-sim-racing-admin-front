import { FileText } from "lucide-react";
import type { ReactNode } from "react";

import { Card, Heading, Tag } from "@/components/atoms";
import { ProductThumbnail, SectionNav, YouTubeEmbed } from "@/components/molecules";
import { youtubeVideoId } from "@/lib/products/detail";
import type { ProductDetail } from "@/types/product-detail";

import { AddImagesButton } from "./add-images-button";
import { ComponentCard } from "./component-card";
import { YoutubeUrlButton } from "./youtube-url-button";


function Section({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[50px] pt-[23px]">
      <div className="mb-3 flex items-center justify-between gap-2.5">
        <Heading level={2} size="xl" id={`${id}-title`} className="tracking-[-0.04em]">
          {title}
        </Heading>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Seções do detalhe com a navegação por âncoras: visão geral, review, componentes e imagens. */
export function ProductSections({ product }: { product: ProductDetail }) {
  const videoId = youtubeVideoId(product.youtubeUrl);
  const hasReview = Boolean(product.reviewContent || product.youtubeUrl);
  const single = product.singleComponent;
  const pieces = single
    ? { id: "ficha-tecnica", label: "Ficha técnica" }
    : { id: "componentes", label: "Componentes" };
  const sections = [
    { id: "visao-geral", label: "Visão geral" },
    { id: "review", label: "Review" },
    pieces,
    { id: "imagens", label: "Imagens" },
  ];

  return (
    <>
      <SectionNav items={sections} />

      <Section id="visao-geral" title="Visão geral">
        <Card className="p-[17px]">
          <p className="whitespace-pre-line leading-[1.7] text-muted">{product.notes || "Sem observações cadastradas."}</p>
        </Card>
      </Section>

      <Section
        id="review"
        title="Review"
        aside={<YoutubeUrlButton productId={product.id} productName={product.name} currentUrl={product.youtubeUrl} />}
      >
        {hasReview ? (
          <Card className={`grid gap-[22px] p-[18px] ${product.reviewContent && product.youtubeUrl ? "md:grid-cols-[1fr_260px] lg:grid-cols-[1fr_340px]" : ""}`}>
            {product.reviewContent && <p className="whitespace-pre-line leading-[1.7] text-muted">{product.reviewContent}</p>}
            {product.youtubeUrl &&
              (videoId ? (
                <YouTubeEmbed videoId={videoId} url={product.youtubeUrl} title={`Review de ${product.name} no YouTube`} />
              ) : (
                <a href={product.youtubeUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-[3px]">
                  Ver vídeo da review ↗
                </a>
              ))}
          </Card>
        ) : (
          <Card className="flex items-center gap-[9px] p-5 text-muted">
            <FileText aria-hidden className="size-[18px]" strokeWidth={1.75} />
            Sem review
          </Card>
        )}
      </Section>

      {single ? (
        <Section id={pieces.id} title={pieces.label}>
          <ComponentCard component={single} currentProductId={product.id} expanded embedded />
        </Section>
      ) : (
        <Section
          id={pieces.id}
          title={pieces.label}
          aside={<Tag>{product.components.length === 1 ? "1 peça" : `${product.components.length} peças`}</Tag>}
        >
          {product.components.map((component, index) => (
            <ComponentCard key={component.id} component={component} currentProductId={product.id} expanded={index === 0} />
          ))}
        </Section>
      )}

      <Section
        id="imagens"
        title="Imagens"
        aside={
          <AddImagesButton {...product.imagesTarget} />
        }
      >
        <Card className="p-[17px]">
          {product.imageUrls.length === 0 ? (
            <p className="text-muted">Nenhuma imagem cadastrada no produto nem nas peças.</p>
          ) : (
            <div className="flex flex-wrap gap-[9px]">
              {product.imageUrls.map((url, index) => (
                <ProductThumbnail key={`${url}-${index}`} src={url} alt={`${product.name}, imagem ${index + 1}`} size={90} height={70} fit="contain" />
              ))}
            </div>
          )}
          {product.usesComponentImages && !single && (
            <p className="mt-2 text-xs text-muted">Usando as imagens dos componentes. Adicione imagens próprias para fotos do conjunto.</p>
          )}
        </Card>
      </Section>
    </>
  );
}
