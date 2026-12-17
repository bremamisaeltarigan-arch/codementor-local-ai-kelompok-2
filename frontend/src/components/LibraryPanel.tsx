// Mengelola pustaka materi dan prompt, termasuk unggah dokumen sumber belajar.
import { useState, type FormEvent } from "react";
import { FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { api, apiForm, downloadFile, send } from "../api/client";
import type { Module, PromptTemplate } from "../types";
import { DocumentUploadField } from "./DocumentUploadField";
import { MaterialLibrary } from "./MaterialLibrary";
import { RichMaterialEditor } from "./RichMaterialEditor";
import { cleanRichHtml, richText } from "../utils/richContent";

type Props = { modules?: Module[]; prompts?: PromptTemplate[]; admin?: boolean; refresh?: () => void; selectedModuleId?: number | null; onSelectModule?: (id: number | null) => void };
type SavedModule = Module & { indexed_chunks?: number };

export function LibraryPanel({ modules = [], prompts = [], admin = false, refresh = () => {}, selectedModuleId = null, onSelectModule = () => {} }: Props) {
  const [kind, setKind] = useState<"module" | "prompt">("module");
  const [editing, setEditing] = useState<Module | PromptTemplate | null>(null);
  const [materialHtml, setMaterialHtml] = useState<string | null>(null);
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [formVersion, setFormVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function remove(type: "modules" | "prompts", id: number) {
    if (!confirm("Hapus data ini?")) return;
    try { await api(`/${type}/${id}`, { method: "DELETE" }); setNotice("Data berhasil dihapus."); refresh(); }
    catch (caught) { setError((caught as Error).message); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    const payload: Record<string, unknown> = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (kind === "module") {
        if (!documentFile) {
          const html = materialHtml ?? ((editing as Module | null)?.content || "");
          if (!richText(html)) throw new Error("Isi materi atau pilih dokumen untuk diunggah.");
          payload.content = html;
        }
      }
      const path = kind === "module" ? "modules" : "prompts";
      let result: SavedModule;
      if (kind === "module" && documentFile) {
        const body = new FormData();
        body.set("title", String(payload.title || ""));
        body.set("category", String(payload.category || ""));
        body.set("source_file", documentFile);
        if (editing) {
          body.set("_method", "put");
          result = await apiForm<SavedModule>(`/${path}/${editing.id}`, body);
        } else {
          result = await apiForm<SavedModule>(`/${path}`, body);
        }
      } else {
        result = editing
          ? await api<SavedModule>(`/${path}/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) })
          : await send<SavedModule>(`/${path}`, payload);
      }
      const count = result.indexed_chunks;
      setNotice(kind === "module" ? `${documentFile ? "Dokumen diproses" : "Materi disimpan"} dan ${count || 0} potongan materi siap dicari.` : "Prompt berhasil disimpan.");
      setEditing(null); setMaterialHtml(null); setDocumentFile(null); setFormVersion(value => value + 1); refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Penyimpanan gagal."); }
    finally { setBusy(false); }
  }

  function resetForm(nextKind: "module" | "prompt") {
    setKind(nextKind); setEditing(null); setMaterialHtml(null); setDocumentFile(null); setFormVersion(value => value + 1); setError(""); setNotice("");
  }

  if (admin) return <section className="content-panel">
    <div className="panel-heading"><div><p className="eyebrow">PENGELOLAAN DATA</p><h2>Panel Admin</h2></div><div className="segmented"><button className={kind === "module" ? "selected" : ""} onClick={() => resetForm("module")}>Materi</button><button className={kind === "prompt" ? "selected" : ""} onClick={() => resetForm("prompt")}>Prompt</button></div></div>
    <form className="admin-form" onSubmit={save}>
      <input key={`title-${kind}-${editing?.id || "new"}-${formVersion}`} placeholder={kind === "module" ? "Judul materi" : "Judul prompt"} name="title" defaultValue={editing?.title || ""} required/>
      <input key={`category-${kind}-${editing?.id || "new"}-${formVersion}`} placeholder={kind === "module" ? "Topik/kategori (mis. AI Cloud Platform)" : "Ringkasan"} name={kind === "module" ? "category" : "summary"} defaultValue={kind === "module" ? (editing as Module | null)?.category : (editing as PromptTemplate | null)?.summary} required/>
      {kind === "module" ? <>
        <DocumentUploadField file={documentFile} currentFilename={(editing as Module | null)?.source_filename} onChange={setDocumentFile}/>
        {!documentFile && <RichMaterialEditor key={`editor-${editing?.id || "new"}-${formVersion}`} value={materialHtml ?? ((editing as Module | null)?.content || "")} onChange={setMaterialHtml}/>}
      </> : <textarea key={`prompt-${editing?.id || "new"}-${formVersion}`} placeholder="Template prompt" name="prompt" defaultValue={(editing as PromptTemplate | null)?.prompt || ""} rows={4} required/>}
      {busy && <p className="indexing-status"><span className="loading-dot"/>Mengekstrak dokumen dan menyiapkan pencarian materi. Mohon tunggu…</p>}
      <div className="button-row"><button className="primary-button" disabled={busy}><Plus size={17}/>{busy ? "Mengindeks…" : editing ? "Simpan perubahan" : "Tambah materi"}</button>{editing && <button type="button" className="secondary-button" onClick={() => { setEditing(null); setMaterialHtml(null); setDocumentFile(null); setFormVersion(value => value + 1); }}>Batal</button>}</div>
    </form>
    {error && <p className="error-text">{error}</p>}{notice && <p className="success-text">{notice}</p>}
    <div className="admin-list">{(kind === "module" ? modules : prompts).map(row => <div className="admin-row" key={row.id}><b>{row.title}</b><div>{kind === "module" && (row as Module).source_filename && <span className="admin-file"><FileText size={14}/>{(row as Module).source_filename}</span>}<button className="icon-button" onClick={() => { setEditing(row); setFormVersion(value => value + 1); setDocumentFile(null); setMaterialHtml(kind === "module" ? cleanRichHtml((row as Module).content) : null); }} aria-label="Edit"><Pencil size={16}/></button><button className="icon-button danger" onClick={() => void remove(kind === "module" ? "modules" : "prompts", row.id)} aria-label="Hapus"><Trash2 size={16}/></button></div></div>)}</div>
  </section>;
  if (prompts.length) return <div className="library-grid">{prompts.map(item => <article className="content-panel library-card" key={item.id}><span className="card-icon"><Pencil size={18}/></span><h3>{item.title}</h3><p>{item.summary}</p><button className="secondary-button" onClick={() => { localStorage.setItem("cm_prompt", item.prompt); window.dispatchEvent(new Event("codementor-prompt")); }}>Gunakan prompt</button></article>)}</div>;
  return <MaterialLibrary modules={modules} selectedModuleId={selectedModuleId} onSelectModule={onSelectModule}/>;
}
