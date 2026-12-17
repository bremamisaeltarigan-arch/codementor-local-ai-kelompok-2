// Memilih dokumen yang akan diekstrak dan disimpan sebagai sumber belajar.
import { useState } from "react";
import { FileText, Trash2, Upload } from "lucide-react";

type Props = { file: File | null; currentFilename?: string; onChange: (file: File | null) => void };
export function DocumentUploadField({ file, currentFilename, onChange }: Props) {
  const [error, setError] = useState("");
  return <div className="document-upload">
    <label className="document-dropzone"><Upload size={20}/><span><b>Unggah dokumen materi</b><small>PDF, DOCX, TXT, MD · maksimal 100 MB</small></span><input type="file" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown" onChange={(event) => { const selected = event.target.files?.[0] || null; if (selected && selected.size > 100 * 1024 * 1024) { setError("Ukuran dokumen maksimal 100 MB."); onChange(null); } else { setError(""); onChange(selected); } event.target.value = ""; }}/></label>
    {error && <small className="error-text">{error}</small>}
    {(file || currentFilename) && <div className="document-selected"><FileText size={18}/><span>{file?.name || currentFilename}</span>{file && <button type="button" aria-label="Hapus file pilihan" onClick={() => onChange(null)}><Trash2 size={15}/></button>}</div>}
    <p>Dokumen akan diproses bertahap dan disiapkan untuk pencarian materi.</p>
  </div>;
}
