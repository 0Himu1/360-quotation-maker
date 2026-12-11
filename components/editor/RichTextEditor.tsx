"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered, Redo2, Rows3, Undo2 } from "lucide-react";
import { useEffect } from "react";

interface Props {
  value: string;
  onChange: (html: string) => void;
  /** Show the "Add row" button that inserts a "Label value" list row. */
  specRows?: boolean;
  label?: string;
  placeholder?: string;
}

export default function RichTextEditor({ value, onChange, specRows = false, label = "Description", placeholder }: Props) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false, blockquote: false, codeBlock: false, horizontalRule: false, code: false, link: false,
      }),
    ],
    content: value,
    editorProps: { attributes: { "aria-label": label, "data-placeholder": placeholder ?? "" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  // Keep the editor in step when the value changes from outside (e.g. "Reset to catalog text").
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if (current !== value) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  if (!editor) return <div className="h-28 rounded-md border border-slate-200 bg-slate-50" />;

  const tools = [
    { title: "Bold", icon: Bold, active: editor.isActive("bold"), run: () => editor.chain().focus().toggleBold().run() },
    { title: "Italic", icon: Italic, active: editor.isActive("italic"), run: () => editor.chain().focus().toggleItalic().run() },
    { title: "Bullet list", icon: List, active: editor.isActive("bulletList"), run: () => editor.chain().focus().toggleBulletList().run() },
    { title: "Numbered list", icon: ListOrdered, active: editor.isActive("orderedList"), run: () => editor.chain().focus().toggleOrderedList().run() },
    { title: "Undo", icon: Undo2, active: false, run: () => editor.chain().focus().undo().run() },
    { title: "Redo", icon: Redo2, active: false, run: () => editor.chain().focus().redo().run() },
  ];

  function addRow() {
    if (!editor) return;
    const row = "<li><p><strong>Label</strong> Details</p></li>";
    if (editor.isActive("bulletList")) {
      editor.chain().focus().splitListItem("listItem").insertContent("<strong>Label</strong> Details").run();
    } else {
      editor.chain().focus("end").insertContent(`<ul>${row}</ul>`).run();
    }
  }

  return (
    <div className="rte overflow-hidden rounded-md border border-slate-200 bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-100 bg-slate-50 px-1.5 py-1">
        {tools.map(({ title, icon: Icon, active, run }) => (
          <button key={title} type="button" title={title} aria-label={title} aria-pressed={active} onClick={run}
            className={`rounded p-1.5 text-slate-600 hover:bg-slate-200 ${active ? "bg-slate-200 text-slate-900" : ""}`}>
            <Icon size={15} />
          </button>
        ))}
        {specRows && (
          <button type="button" onClick={addRow} className="ml-auto flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-brand-dark hover:bg-peach"
            title="Add a spec row. Bold the first words to make them the row label.">
            <Rows3 size={14} /> Add spec row
          </button>
        )}
      </div>
      <EditorContent editor={editor} />
      {specRows && (
        <p className="border-t border-slate-100 px-3 py-1.5 text-[11px] text-slate-500">
          Each bullet becomes one table row. <b>Bold</b> words at the start of a bullet are the row label.
        </p>
      )}
    </div>
  );
}
