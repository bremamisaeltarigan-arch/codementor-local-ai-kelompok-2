// Menampilkan materi bergaya halaman mata kuliah LMS dengan isi yang langsung terbuka.
import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Download, FileText, Search } from "lucide-react";
import { downloadFile } from "../api/client";
import type { Module } from "../types";
import { cleanRichHtml, richText } from "../utils/richContent";
import { splitSubMaterials } from "../utils/materialSections";

type Props = { modules: Module[]; selectedModuleId: number | null; onSelectModule: (id: number | null) => void };
type Topic = { module: Module; parts: { title: string; html: string }[] };

export function MaterialLibrary({ modules, selectedModuleId }: Props) {
  const [query, setQuery] = useState("");
  const previousSelection = useRef(selectedModuleId);
  const selected = modules.find((module) => module.id === selectedModuleId) || modules[0];
  const courseTopics = useMemo(() => selected ? modules.filter((module) => module.category === selected.category) : [], [modules, selected]);
  const topics = useMemo<Topic[]>(() => courseTopics.map((module) => ({ module, parts: splitSubMaterials(module.content, module.source_filename?.replace(/\.[^.]+$/, "") || "Isi Dokumen") })), [courseTopics]);
  const visibleTopics = useMemo(() => topics.map((topic) => {
    const topicMatches = `${topic.module.title} ${topic.module.category}`.toLocaleLowerCase("id").includes(query.trim().toLocaleLowerCase("id"));
    const parts = topicMatches || !query.trim() ? topic.parts : topic.parts.filter((part) => `${part.title} ${richText(part.html)}`.toLocaleLowerCase("id").includes(query.trim().toLocaleLowerCase("id")));
    return { ...topic, parts };
  }).filter((topic) => topic.parts.length), [topics, query]);

  useEffect(() => {
    const changed = previousSelection.current !== selectedModuleId;
    previousSelection.current = selectedModuleId;
    if (!selectedModuleId) return;
    if (!visibleTopics.some((topic) => topic.module.id === selectedModuleId)) { if (changed) setQuery(""); return; }
    document.querySelector(`[data-topic-id="${selectedModuleId}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedModuleId, visibleTopics]);

  if (!selected) return <div className="material-empty"><BookOpen size={25}/><h3>Belum ada materi</h3><p>Materi yang ditambahkan admin akan muncul di sini.</p></div>;
  return <section className="course-page">
    <header className="course-page-head"><h1>{selected.category || selected.title}</h1><nav aria-label="Breadcrumb"><span>Dashboard</span><i>/</i><span>Pustaka Materi</span><i>/</i><strong>{selected.title}</strong></nav></header>
    <div className="course-page-content">
      <div className="course-tools"><div><p className="eyebrow">MATERI PERKULIAHAN</p><h2>{selected.category || "Daftar Topik"}</h2><p className="muted">Isi materi ditampilkan langsung di bawah judulnya.</p></div><label className="material-search"><Search size={18}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari topik atau sub-materi…"/><span>{visibleTopics.reduce((total, topic) => total + topic.parts.length, 0)} item</span></label></div>
      {visibleTopics.length === 0 ? <div className="material-empty"><Search size={24}/><h3>Sub-materi tidak ditemukan</h3><p>Coba kata pencarian yang berbeda.</p><button type="button" onClick={() => setQuery("")}>Hapus pencarian</button></div> : visibleTopics.map((topic) => <section className="course-topic" key={topic.module.id} data-topic-id={topic.module.id}>
        <div className="course-topic-heading"><span>TOPIK {courseTopics.findIndex((module) => module.id === topic.module.id) + 1}</span><h2>{topic.module.title}</h2><small>{topic.parts.length} sub-materi</small></div>
        {topic.module.source_filename && <button type="button" className="source-file-download" onClick={() => void downloadFile(`/modules/${topic.module.id}/download`, topic.module.source_filename!).catch((error) => alert(error.message))}><FileText size={17}/><span>{topic.module.source_filename}</span><Download size={16}/></button>}
        <div className="course-submaterials">{topic.parts.map((part, index) => <article className="course-submaterial" key={`${topic.module.id}-${index}`}>
          <h3 className="course-submaterial-title"><FileText size={17}/><span>{part.title}</span></h3>
          <div className="material-content" dangerouslySetInnerHTML={{ __html: cleanRichHtml(part.html) || "<p>Isi sub-materi belum tersedia.</p>" }}/>
        </article>)}</div>
      </section>)}
    </div>
  </section>;
}
