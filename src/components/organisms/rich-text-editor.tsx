"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import { Button, Card } from "@/components/atoms";

type RichTextEditorProps = {
  /** Nome do campo para leitores de tela. */
  label: string;
  initialHtml: string;
  /** Chamado a cada mudança com o HTML, ou null quando o texto fica vazio. */
  onChange: (html: string | null) => void;
};

function ToolbarButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // mousedown evita que o editor perca a seleção antes do clique.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`grid size-8 place-items-center rounded-md [&_svg]:size-4 ${
        active ? "bg-foreground text-background" : "text-muted hover:bg-sub hover:text-foreground"
      } disabled:pointer-events-none disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

const Separator = () => <span aria-hidden className="mx-1 h-5 w-px bg-line" />;

/** Barra de formatação: o estado (negrito ativo, título...) acompanha a posição do cursor. */
function Toolbar({ editor, onLink }: { editor: Editor; onLink: () => void }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      paragraph: current.isActive("paragraph"),
      h2: current.isActive("heading", { level: 2 }),
      h3: current.isActive("heading", { level: 3 }),
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      link: current.isActive("link"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  return (
    <div role="toolbar" aria-label="Formatação" className="flex flex-wrap items-center gap-0.5 border-b border-line bg-sub/60 px-2 py-1.5">
      <ToolbarButton label="Parágrafo" active={state.paragraph} onClick={() => chain().setParagraph().run()}>
        <Pilcrow aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <ToolbarButton label="Título" active={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        <Heading2 aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <ToolbarButton label="Subtítulo" active={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        <Heading3 aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <Separator />
      <ToolbarButton label="Negrito (Ctrl+B)" active={state.bold} onClick={() => chain().toggleBold().run()}>
        <Bold aria-hidden strokeWidth={2} />
      </ToolbarButton>
      <ToolbarButton label="Itálico (Ctrl+I)" active={state.italic} onClick={() => chain().toggleItalic().run()}>
        <Italic aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <ToolbarButton label="Sublinhado (Ctrl+U)" active={state.underline} onClick={() => chain().toggleUnderline().run()}>
        <Underline aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <ToolbarButton label="Riscado" active={state.strike} onClick={() => chain().toggleStrike().run()}>
        <Strikethrough aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <Separator />
      <ToolbarButton label="Lista" active={state.bulletList} onClick={() => chain().toggleBulletList().run()}>
        <List aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <ToolbarButton label="Lista numerada" active={state.orderedList} onClick={() => chain().toggleOrderedList().run()}>
        <ListOrdered aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <ToolbarButton label="Citação" active={state.blockquote} onClick={() => chain().toggleBlockquote().run()}>
        <Quote aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <ToolbarButton label="Linha divisória" onClick={() => chain().setHorizontalRule().run()}>
        <Minus aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <Separator />
      <ToolbarButton label="Inserir link" active={state.link} onClick={onLink}>
        <Link2 aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <ToolbarButton label="Remover link" disabled={!state.link} onClick={() => chain().extendMarkRange("link").unsetLink().run()}>
        <Unlink aria-hidden strokeWidth={1.75} />
      </ToolbarButton>
      <span className="ml-auto flex gap-0.5">
        <ToolbarButton label="Desfazer (Ctrl+Z)" disabled={!state.canUndo} onClick={() => chain().undo().run()}>
          <Undo2 aria-hidden strokeWidth={1.75} />
        </ToolbarButton>
        <ToolbarButton label="Refazer (Ctrl+Shift+Z)" disabled={!state.canRedo} onClick={() => chain().redo().run()}>
          <Redo2 aria-hidden strokeWidth={1.75} />
        </ToolbarButton>
      </span>
    </div>
  );
}

/**
 * Editor de texto formatado (review e comparações), no estilo de um editor de blog: o texto já
 * aparece formatado enquanto se escreve.
 */
export function RichTextEditor({ label, initialHtml, onChange }: RichTextEditorProps) {
  const linkId = useId();
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
    ],
    content: initialHtml,
    // Evita diferença entre o HTML do servidor e o do navegador: o editor nasce no navegador.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "rich-text min-h-[420px] px-6 py-5 outline-none",
        "aria-label": label,
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? null : current.getHTML()),
  });

  function openLink() {
    if (!editor) return;
    setLinkValue((editor.getAttributes("link").href as string | undefined) ?? "");
    setLinkOpen(true);
  }

  function applyLink() {
    if (!editor) return;
    const href = linkValue.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (href) chain.setLink({ href }).run();
    else chain.unsetLink().run();
    setLinkOpen(false);
  }

  return (
    <Card className="overflow-visible">
      {editor ? <Toolbar editor={editor} onLink={openLink} /> : <div className="h-[45px] border-b border-line bg-sub/60" />}

      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
          <label htmlFor={linkId} className="text-sm font-medium">
            Link
          </label>
          <input
            id={linkId}
            type="url"
            autoFocus
            value={linkValue}
            onChange={(event) => setLinkValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
              if (event.key === "Escape") setLinkOpen(false);
            }}
            placeholder="https://..."
            className="h-8 min-w-0 flex-1 rounded-md border border-strong bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted"
          />
          <Button onClick={applyLink}>Aplicar</Button>
          <Button variant="secondary" onClick={() => setLinkOpen(false)}>
            Cancelar
          </Button>
        </div>
      )}

      {editor ? (
        <EditorContent editor={editor} />
      ) : (
        <div role="status" aria-label="Carregando o editor" className="min-h-[420px] animate-pulse bg-background" />
      )}
    </Card>
  );
}
