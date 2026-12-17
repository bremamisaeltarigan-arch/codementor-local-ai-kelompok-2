// Memecah isi materi menjadi sub-bagian berdasarkan heading atau nomor topik.
import { cleanRichHtml, richText } from "./richContent";

export type SubMaterial = { title: string; html: string };
const headingPattern = /^(?:[A-Z]\.\s+(?:Tujuan Pembelajaran|Tugas Terstruktur|Pendahuluan|Petunjuk|Latihan|Ringkasan|Kesimpulan)\b|\d+(?:\.\d+)+\s+|\d+\.\s+[A-Z][A-Z0-9\s:&/()()-]{4,}$|Ringkasan\b|Tugas Terstruktur\b|Praktikum\b|Referensi\b|Quick Check\b|Decision Check\b)/i;
const textEscapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeText = (text: string) => text.replace(/[&<>"']/g, (char) => textEscapes[char]);

function isBoldHeading(node: Node, text: string): boolean {
  if (!(node instanceof HTMLElement) || !["P", "DIV"].includes(node.tagName) || !text) return false;
  const boldText = Array.from(node.querySelectorAll("strong, b")).map((part) => part.textContent || "").join(" ").replace(/\s+/g, " ").trim();
  return boldText === text.replace(/\s+/g, " ").trim();
}

function isTableOfContentsLine(text: string): boolean {
  return /^(?:daftar isi|table of contents|contents)$/i.test(text.trim()) || /^\d{1,4}$/.test(text.trim()) || /(?:\.{3,}|(?:\.\s*){4,}|…{2,}|·{3,})\s*\d{1,4}\s*$/u.test(text);
}

function isGenericMaterialLabel(text: string): boolean {
  return /^(?:materi|isi materi|materi lengkap|content|contents)$/i.test(text.trim());
}

export function splitSubMaterials(content: string, fallbackTitle = "Isi Dokumen"): SubMaterial[] {
  const document = new DOMParser().parseFromString(cleanRichHtml(content), "text/html");
  const groups: SubMaterial[] = [];
  let current: SubMaterial | null = null;
  let preamble = "";
  Array.from(document.body.childNodes).forEach((node) => {
    const text = richText(node.textContent || "");
    if (!text && (node.nodeType === Node.TEXT_NODE || !(node instanceof HTMLElement) || !node.querySelector("img, table"))) return;
    if (isTableOfContentsLine(text)) return;
    // Label bawaan editor seperti "Materi" bukan sub-judul untuk ditampilkan.
    if (isGenericMaterialLabel(text)) return;
    const isHeading = (node instanceof HTMLElement && /^H[1-6]$/.test(node.tagName)) || isBoldHeading(node, text);
    if (isHeading || headingPattern.test(text)) {
      if (current) groups.push(current);
      current = { title: text || fallbackTitle, html: preamble };
      preamble = "";
      return;
    }
    const html = node instanceof HTMLElement ? node.outerHTML : escapeText(node.textContent || "");
    if (current) current.html += html;
    else preamble += html;
  });
  if (current) groups.push(current);
  if (!groups.length && preamble.trim()) groups.push({ title: fallbackTitle, html: preamble });
  return groups.length ? groups : [{ title: fallbackTitle, html: preamble }];
}
