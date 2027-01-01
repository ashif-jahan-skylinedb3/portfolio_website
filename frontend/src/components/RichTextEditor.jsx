import Image from "@tiptap/extension-image";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef } from "react";
import { uploadImage } from "../api";

const tools = [
  { label: "H2", title: "Heading", mark: ["heading", { level: 2 }], run: (chain) => chain.toggleHeading({ level: 2 }) },
  { label: "H3", title: "Subheading", mark: ["heading", { level: 3 }], run: (chain) => chain.toggleHeading({ level: 3 }) },
  { label: "B", title: "Bold", mark: ["bold"], run: (chain) => chain.toggleBold() },
  { label: "I", title: "Italic", mark: ["italic"], run: (chain) => chain.toggleItalic() },
  { label: "U", title: "Underline", mark: ["underline"], run: (chain) => chain.toggleUnderline() },
  { label: "• List", title: "Bullet list", mark: ["bulletList"], run: (chain) => chain.toggleBulletList() },
  { label: "1. List", title: "Numbered list", mark: ["orderedList"], run: (chain) => chain.toggleOrderedList() },
  { label: "Quote", title: "Quote", mark: ["blockquote"], run: (chain) => chain.toggleBlockquote() },
];

export const RichTextEditor = ({ value, onChange, onError, setUploading }) => {
  const fileInput = useRef(null);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image,
    ],
    content: value,
    shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: "article-body", "aria-label": "Article body" } },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  const setLink = () => {
    const url = window.prompt("Link URL (leave empty to remove the link)", editor.getAttributes("link").href ?? "");
    if (url === null) return;

    const chain = editor.chain().focus().extendMarkRange("link");
    if (!url) return chain.unsetLink().run();
    if (!/^(https?:\/\/|mailto:)/.test(url)) {
      return onError(new Error("Links must start with https://, http:// or mailto:"));
    }
    chain.setLink({ href: url }).run();
  };

  const insertImage = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const src = await uploadImage(file);
      const alt = window.prompt("Describe the image for screen readers (alt text)", "") ?? "";
      if (!editor.isDestroyed) editor.chain().focus().setImage({ src, alt }).run();
    } catch (err) {
      onError(err);
    }
    setUploading(false);
  };

  if (!editor) return null;

  return (
    <div className="rich-editor">
      <div className="rich-toolbar" role="toolbar" aria-label="Formatting">
        {tools.map((tool) => (
          <button
            type="button"
            key={tool.title}
            title={tool.title}
            aria-pressed={editor.isActive(...tool.mark)}
            onClick={() => tool.run(editor.chain().focus()).run()}
          >
            {tool.label}
          </button>
        ))}
        <button type="button" title="Link" aria-pressed={editor.isActive("link")} onClick={setLink}>
          Link
        </button>
        <button type="button" title="Insert image" onClick={() => fileInput.current.click()}>
          Image
        </button>
        <button type="button" title="Undo" aria-label="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
          ↺
        </button>
        <button type="button" title="Redo" aria-label="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
          ↻
        </button>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={insertImage} hidden />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};
