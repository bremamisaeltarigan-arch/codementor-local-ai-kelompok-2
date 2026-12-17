// Editor materi dengan format teks, tabel, dan gambar yang tersimpan di database.
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Bold, CornerDownRight, ImagePlus, Italic, List, Table2, Underline } from "lucide-react";
import { cleanRichHtml } from "../utils/richContent";

type Props = { value: string; onChange: (html: string) => void };
export function RichMaterialEditor({ value, onChange }: Props) {
  const editor = useRef<HTMLDivElement>(null);
  const [imageError, setImageError] = useState("");
  useEffect(() => {
    const cleaned = cleanRichHtml(value);
    if (editor.current && editor.current.innerHTML !== cleaned) editor.current.innerHTML = cleaned;
  }, []);
  function format(command: string) {
    editor.current?.focus();
    document.execCommand(command);
    if (editor.current) onChange(cleanRichHtml(editor.current.innerHTML));
  }
  function insertTable() {
    editor.current?.focus();
    document.execCommand("insertHTML", false, '<table><tbody><tr><th>Kolom 1</th><th>Kolom 2</th></tr><tr><td>Isi</td><td>Isi</td></tr></tbody></table><p><br></p>');
    if (editor.current) onChange(cleanRichHtml(editor.current.innerHTML));
  }
  function activeTableCell() {
    const anchor = window.getSelection()?.anchorNode;
    const activeElement = anchor instanceof Element ? anchor : anchor?.parentElement;
    return activeElement?.closest("td, th") as HTMLTableCellElement | null;
  }
  function exitTable() {
    const cell = activeTableCell();
    const table = cell?.closest("table");
    if (!table) return;
    const next = table.nextElementSibling?.tagName === "P" ? table.nextElementSibling as HTMLParagraphElement : document.createElement("p");
    if (!next.parentElement) table.insertAdjacentElement("afterend", next);
    if (!next.innerHTML.trim()) next.innerHTML = "<br>";
    const range = document.createRange();
    range.selectNodeContents(next);
    range.collapse(true);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    editor.current?.focus();
    onChange(cleanRichHtml(editor.current?.innerHTML || ""));
  }
  function handleEditorKeys(event: KeyboardEvent<HTMLDivElement>) {
    const activeCell = activeTableCell();
    if (event.key === "Enter" && activeCell) {
      event.preventDefault();
      if (event.ctrlKey || event.metaKey) { exitTable(); return; }
      document.execCommand("insertHTML", false, "<br>");
      if (editor.current) onChange(cleanRichHtml(editor.current.innerHTML));
      return;
    }
    if (event.key !== "Tab" || !activeCell) return;
    const cell = activeCell;
    if (!cell) return;
    event.preventDefault();
    const row = cell.parentElement as HTMLTableRowElement;
    const index = Array.from(row.cells).indexOf(cell);
    let destination = event.shiftKey ? row.cells[index - 1] : row.cells[index + 1];
    if (!destination && !event.shiftKey) {
      const nextRow = row.nextElementSibling as HTMLTableRowElement | null;
      const targetRow = nextRow || (row.parentElement as HTMLTableSectionElement).insertRow();
      if (!nextRow) Array.from(row.cells).forEach(() => { targetRow.insertCell().innerHTML = "<br>"; });
      destination = targetRow.cells[0];
    }
    if (destination) {
      const range = document.createRange();
      range.selectNodeContents(destination);
      range.collapse(true);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }
  function insertImage(file?: File) {
    if (!file) return;
    if (!/^(image\/png|image\/jpeg|image\/webp|image\/gif)$/.test(file.type) || file.size > 2 * 1024 * 1024) { setImageError("Pilih gambar JPG, PNG, WEBP, atau GIF maksimal 2 MB."); return; }
    const storedBytes = Array.from(editor.current?.querySelectorAll("img[src^='data:image']") || []).reduce((total, image) => total + (image.getAttribute("src")?.length || 0) * 0.75, 0);
    if (storedBytes + file.size > 4 * 1024 * 1024) { setImageError("Ukuran total gambar dalam satu materi maksimal 4 MB."); return; }
    setImageError("");
    const reader = new FileReader();
    reader.onload = () => {
      editor.current?.focus();
      document.execCommand("insertHTML", false, `<p><img src="${reader.result}" alt="${file.name.replace(/[&<>\"]/g, "")}" /></p><p>Keterangan gambar: tulis penjelasan di sini.</p><p><br></p>`);
      if (editor.current) onChange(cleanRichHtml(editor.current.innerHTML));
    };
    reader.readAsDataURL(file);
  }
  return <div className="rich-editor-wrap">
    <div className="rich-toolbar" aria-label="Alat pemformatan materi">
      <button type="button" title="Tebal" onClick={() => format("bold")}><Bold size={16}/></button>
      <button type="button" title="Miring" onClick={() => format("italic")}><Italic size={16}/></button>
      <button type="button" title="Garis bawah" onClick={() => format("underline")}><Underline size={16}/></button>
      <button type="button" title="Daftar" onClick={() => format("insertUnorderedList")}><List size={16}/></button>
      <button type="button" title="Sisipkan tabel 2 kolom" onClick={insertTable}><Table2 size={16}/></button>
      <button type="button" title="Buat paragraf setelah tabel (Ctrl+Enter)" onMouseDown={(event) => event.preventDefault()} onClick={exitTable}><CornerDownRight size={16}/></button>
      <label title="Sisipkan gambar"><ImagePlus size={16}/><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(event) => { insertImage(event.target.files?.[0]); event.target.value = ""; }}/></label>
      <small>Enter membuat baris teks di dalam sel. Ctrl+Enter membuat paragraf di bawah tabel.</small>
    </div>
    <div ref={editor} className="rich-editor" contentEditable suppressContentEditableWarning role="textbox" aria-label="Isi materi" aria-multiline="true" onKeyDown={handleEditorKeys} onInput={() => { if (editor.current) onChange(cleanRichHtml(editor.current.innerHTML)); }} />
    {imageError && <small className="error-text">{imageError}</small>}
  </div>;
}
