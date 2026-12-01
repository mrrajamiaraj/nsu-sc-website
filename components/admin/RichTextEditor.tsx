"use client";

import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExt from "@tiptap/extension-image";
import LinkExt from "@tiptap/extension-link";
import { Bold, Italic, List, ListOrdered, Heading2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { newsFont } from "@/lib/fonts";

export function RichTextEditor({ name, defaultValue, onChange }: { name: string; defaultValue?: string; /** Called with the HTML after each edit. */ onChange?: (html: string) => void }) {
  const [html, setHtml] = useState(defaultValue ?? "");

  const editor = useEditor({
    extensions: [StarterKit, ImageExt, LinkExt.configure({ openOnClick: false })],
    content: defaultValue || "",
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const next = editor.getHTML();
      setHtml(next);
      onChange?.(next);
    },
  });

  if (!editor) return null;

  const toolbarBtn = (active: boolean) =>
    cn("flex h-9 w-9 items-center justify-center rounded-[8px] text-ink/70 transition-colors hover:bg-hi/[0.07] hover:text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent", active && "bg-accent/15 text-accent");

  return (
    <div className={cn(newsFont.variable, "rounded-[10px] border border-hi/10 bg-deep transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_3px_rgb(var(--c-accent)/0.18)]")}>
      <div className="sticky top-0 z-[1] flex flex-wrap gap-0.5 rounded-t-[10px] border-b border-hi/10 bg-deep/95 p-1.5 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={toolbarBtn(editor.isActive("bold"))}
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={toolbarBtn(editor.isActive("italic"))}
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={toolbarBtn(editor.isActive("heading", { level: 2 }))}
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={toolbarBtn(editor.isActive("bulletList"))}
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={toolbarBtn(editor.isActive("orderedList"))}
        >
          <ListOrdered className="h-4 w-4" />
        </button>
      </div>
      <EditorContent
        editor={editor}
        className="px-5 py-4 text-[17px] leading-[1.7] text-ink/90 [font-family:var(--font-news),Georgia,serif] [&_.ProseMirror]:min-h-[200px] [&_.ProseMirror]:outline-none [&_.ProseMirror_a]:text-accent [&_.ProseMirror_a]:underline [&_.ProseMirror_h2]:mb-2 [&_.ProseMirror_h2]:mt-6 [&_.ProseMirror_h2]:text-[24px] [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h2]:leading-tight [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6 [&_.ProseMirror_p]:mb-4 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-6"
      />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
