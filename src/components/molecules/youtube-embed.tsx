import { TextLink } from "@/components/atoms";

type YouTubeEmbedProps = {
  videoId: string;
  title: string;
  /** Link original, mostrado embaixo do vídeo. */
  url: string;
};

/** Vídeo do YouTube incorporado (domínio sem cookies) com o link para assistir lá. */
export function YouTubeEmbed({ videoId, title, url }: YouTubeEmbedProps) {
  return (
    <div>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`}
        title={title}
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="aspect-video w-full rounded-lg border border-line bg-sub"
      />
      <p className="mt-[5px] text-[11px] text-muted">
        <TextLink href={url} external>
          Assistir no YouTube
        </TextLink>
      </p>
    </div>
  );
}
