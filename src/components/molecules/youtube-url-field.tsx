import Image from "next/image";
import type { ReactNode } from "react";

import { isYoutubeUrl, youtubeVideoId } from "@/lib/products/detail";

type YoutubeUrlFieldProps = {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
};

/** Campo para colar um link do YouTube, com aviso de link inválido e a miniatura do vídeo reconhecido. */
export function YoutubeUrlField({ id, label, value, onChange }: YoutubeUrlFieldProps) {
  const url = value.trim();
  const valid = url !== "" && isYoutubeUrl(url);
  const videoId = valid ? youtubeVideoId(url) : null;
  const inputError = url !== "" && !valid ? "Cole um link do YouTube (youtube.com ou youtu.be)." : null;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        type="url"
        inputMode="url"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://www.youtube.com/watch?v=..."
        aria-invalid={inputError ? true : undefined}
        className="h-10 w-full rounded-[7px] border border-strong bg-background px-[11px] text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted aria-invalid:border-error"
      />
      <p className="mt-1 text-xs text-muted">Aceita links do youtube.com e do youtu.be, inclusive Shorts.</p>
      {inputError && (
        <p role="alert" className="mt-1.5 text-xs text-error">
          {inputError}
        </p>
      )}

      {videoId && (
        <div className="mt-3 flex items-center gap-3 rounded-[7px] border border-line p-2">
          <Image
            src={`https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`}
            alt=""
            width={120}
            height={68}
            unoptimized
            className="h-[68px] w-[120px] shrink-0 rounded-md bg-sub object-cover"
          />
          <span className="text-xs text-muted">
            Vídeo reconhecido: <span className="font-mono text-foreground">{videoId}</span>
          </span>
        </div>
      )}
    </div>
  );
}
