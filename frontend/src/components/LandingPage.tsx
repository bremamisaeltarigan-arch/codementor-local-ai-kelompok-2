// Halaman awal CodeMentor untuk memperkenalkan fitur belajar.
import { useState } from "react";
import { ArrowRight, BookOpen, Braces, Code2, Database, Menu, MessageSquareText, Paperclip, Play, Sparkles, X } from "lucide-react";

type Props = { onLogin: () => void; onAsk: (prompt: string) => void };

const features = [
  { label: "Asisten Belajar", icon: MessageSquareText, title: "Belajar dengan sumber yang bisa dicek", copy: "Ajukan pertanyaan, pilih mode belajar, dan lihat dokumen kampus yang dipakai untuk menyusun jawaban." },
  { label: "Pustaka Materi", icon: BookOpen, title: "Materi kuliah rapi dan mudah dicari", copy: "Simpan materi dari dosen, kelompokkan berdasarkan pertemuan, lalu cari isi materi sebagai referensi jawaban." },
  { label: "Ringkasan Prompt", icon: Sparkles, title: "Mulai dari prompt yang terarah", copy: "Gunakan template untuk memahami konsep, membedah kesalahan, latihan bertahap, atau meninjau kode." },
  { label: "Code Scratchpad", icon: Code2, title: "Bawa potongan kode ke tutor", copy: "Tempel kode dan minta penjelasan atau bantuan mencari penyebab kesalahan." },
  { label: "Panel Admin", icon: Database, title: "Kelola sumber belajar", copy: "Admin dapat memperbarui materi referensi dan prompt dari satu panel." }
];

const faqs = [
  ["Bagaimana asisten menggunakan materi kampus?", "Asisten mencari materi yang paling sesuai, memakai isinya untuk menyusun jawaban, lalu menampilkan sumber yang digunakan."],
  ["Apakah pertanyaan dikirim ke layanan cloud?", "Pertanyaan diproses oleh model kecerdasan buatan yang berjalan di lingkungan lokal."],
  ["Bagaimana jika pencarian materi utama terkendala?", "Aplikasi tetap mencoba menemukan referensi dengan mencocokkan kata-kata dalam pertanyaan dan materi."],
  ["Bisakah saya bertanya dengan bahasa pemrograman lain?", "Bisa. Tulis nama bahasa atau tempel kodenya langsung ke chat; tutor mengikuti konteks pertanyaan."],
  ["Apakah foto bisa dianalisis?", "Unggah gambar di chat. Analisis gambar memerlukan model yang mendukung input gambar."]
];

export function LandingPage({ onLogin, onAsk }: Props) {
  const [navOpen, setNavOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [withSources, setWithSources] = useState(true);
  const [faqOpen, setFaqOpen] = useState(0);
  const ask = (value = prompt) => value.trim() ? onAsk(value.trim()) : onLogin();

  return <div className="landing-page">
    <header className="landing-nav">
      <a href="#home" className="landing-brand"><span className="landing-logo"><Braces size={19}/></span>CodeMentor <b>AI</b></a>
      <button className="landing-menu-toggle" onClick={() => setNavOpen(!navOpen)} aria-label="Buka navigasi">{navOpen ? <X/> : <Menu/>}</button>
      <nav className={navOpen ? "landing-links open" : "landing-links"}>
        <a href="#home" onClick={() => setNavOpen(false)}>Beranda</a>
        <a href="#rag" onClick={() => setNavOpen(false)}>Cara Kerja</a>
        <a href="#features" onClick={() => { setNavOpen(false); setActiveTab(1); }}>Pustaka Materi</a>
        <a href="#features" onClick={() => { setNavOpen(false); setActiveTab(2); }}>Ringkasan Prompt</a>
        <a href="#faq" onClick={() => setNavOpen(false)}>FAQ</a>
      </nav>
      <div className="landing-nav-actions"><button className="landing-login" onClick={onLogin}>Login</button><button className="landing-cta small" onClick={onLogin}>Mulai Gratis <ArrowRight size={15}/></button></div>
    </header>

    <main>
      <section className="hero-dot" id="home"><div className="hero-content">
        <span className="hero-kicker"><Sparkles size={15}/> ASISTEN BELAJAR UNTUK MAHASISWA TEKNIK INFORMATIKA</span>
        <h1>Asisten Belajar AI Lokal<br/>untuk Konsep Pemrograman</h1>
        <p>Membantu mahasiswa Teknik Informatika memahami konsep pemrograman, membedah kesalahan kode, dan menemukan referensi dari materi kampus.</p>
        <form className="hero-prompt" onSubmit={event => { event.preventDefault(); ask(); }}>
          <button type="button" className="hero-attach" title="Lampiran tersedia setelah masuk"><Paperclip size={19}/></button>
          <input value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Tanyakan konsep pemrograman atau tempel kode error..."/>
          <button className="landing-cta">Tanya Asisten <ArrowRight size={17}/></button>
        </form>
        <div className="quick-prompts"><span>Coba:</span>{["Analogi Variabel & Loop", "Bedah Error Kode", "Konsep REST API"].map(item => <button key={item} onClick={() => { setPrompt(item); ask(item); }}>{item}</button>)}</div>
        <a href="#rag" className="watch-link"><span><Play size={14} fill="currentColor"/></span>Lihat Cara Kerja</a>
        <div className="hero-proof"><span><i/> Berjalan di perangkat lokal</span><span><Database size={15}/> Referensi materi kampus</span><span><Code2 size={15}/> Dukungan berbagai bahasa</span></div>
      </div></section>

      <section className="rag-showcase" id="rag"><div className="showcase-glow"/><div className="section-inner">
        <div className="showcase-heading"><span className="amber-label">PENCARIAN SUMBER BELAJAR</span><h2>Satu Pertanyaan, Jawaban Terverifikasi Materi Kampus</h2><p>Bandingkan jawaban umum dengan jawaban yang memakai materi dari database.</p>
          <div className="rag-switch"><button className={withSources ? "on" : ""} onClick={() => setWithSources(true)}>Dengan Sumber Materi</button><button className={!withSources ? "on muted-on" : ""} onClick={() => setWithSources(false)}>Tanpa Sumber Materi</button></div>
        </div>
        <div className="showcase-flow">
          <article className="showcase-card source-mock"><div className="mock-top"><span>MATERI DASAR & REFERENSI</span><span className="mock-live">● {withSources ? "2 sumber" : "Sumber tidak digunakan"}</span></div>
            <div className="mock-doc"><div className="mock-doc-icon"><Database size={18}/></div><div><b>{withSources ? "Variabel & Logika Dasar" : "Tidak ada sumber database"}</b><p>{withSources ? "Variabel menyimpan nilai yang dapat dipakai kembali. Percabangan mengatur alur program." : "Jawaban dibuat tanpa mengambil dokumen materi."}</p></div><strong>{withSources ? "94%" : "—"}</strong></div>
            <div className="mock-doc"><div className="mock-doc-icon indigo"><BookOpen size={18}/></div><div><b>{withSources ? "Konsep REST API & JSON" : "Referensi tidak digunakan"}</b><p>{withSources ? "Metode HTTP digunakan untuk membaca dan mengubah data." : "Sumber tidak ditampilkan untuk jawaban ini."}</p></div><strong>{withSources ? "87%" : "—"}</strong></div>
            <div className="mock-query">Pertanyaan <b>“Apa fungsi variabel?”</b></div>
          </article>
          <div className="flow-arrow"><ArrowRight size={22}/></div>
          <article className="showcase-card answer-mock"><div className="mock-top"><span>HASIL PENJELASAN CODEMENTOR AI</span><span className="answer-status">● TERJAWAB</span></div><div className="answer-body">
            <span className="ai-chip"><Sparkles size={14}/> CodeMentor AI</span><h3>{withSources ? "Variabel adalah tempat menyimpan data sementara." : "Variabel adalah nama yang merujuk pada sebuah nilai."}</h3>
            <p>{withSources ? "Bayangkan variabel seperti kotak berlabel. Program dapat menyimpan nilai di dalamnya dan menggunakannya kembali saat diperlukan." : "Model menjawab dari pengetahuan umum tanpa konteks materi kampus."}</p>
            <div className="answer-citation">{withSources ? <><BookOpen size={15}/> Berdasarkan <b>Variabel & Logika Dasar</b><span>94% cocok</span></> : <><Sparkles size={15}/> Jawaban umum<span>tanpa sumber materi</span></>}</div>
          </div></article>
        </div>
        <div className="showcase-foot"><span>01 <b>Cari</b> materi</span><span>02 <b>Tambahkan</b> konteks</span><span>03 <b>Susun</b> jawaban</span></div>
      </div></section>

      <section className="feature-section" id="features"><div className="section-inner">
        <div className="section-title"><span className="section-kicker">SATU RUANG BELAJAR LENGKAP</span><h2>Satu Platform Belajar Pemrograman,<br/>dari Konsep hingga Debugging</h2><p>Semua alat belajar terhubung ke sumber materi dan alur belajar yang sama.</p></div>
        <div className="feature-tabs">{features.map((feature, index) => <button key={feature.label} className={activeTab === index ? "active" : ""} onClick={() => setActiveTab(index)}><feature.icon size={16}/>{feature.label}</button>)}</div>
        <div className="feature-preview"><div className="feature-copy"><span className="feature-count">FITUR 0{activeTab + 1}</span><h3>{features[activeTab].title}</h3><p>{features[activeTab].copy}</p><button className="text-link" onClick={onLogin}>Mulai gunakan fitur <ArrowRight size={16}/></button></div>
          <div className="feature-visual"><div className="visual-window"><div className="window-head"><i/><i/><i/><span>codementor.local</span></div><div className="window-body"><div className="visual-sidebar"><b>⌘ CodeMentor</b><span className={activeTab === 0 ? "sel" : ""}>Asisten Belajar</span><span className={activeTab === 1 ? "sel" : ""}>Pustaka Materi</span><span className={activeTab === 2 ? "sel" : ""}>Ringkasan Prompt</span></div><div className="visual-content"><small>{features[activeTab].label.toUpperCase()}</small><h4>{features[activeTab].title}</h4><div className="visual-lines"><i/><i/><i/></div><div className="visual-mini-card"><Database size={16}/><span>{activeTab === 0 ? "Referensi materi ditemukan" : activeTab === 1 ? "Materi terhubung ke database" : activeTab === 2 ? "Prompt siap digunakan" : "Ruang belajar aktif"}</span><b>{activeTab === 0 ? "94%" : "✓"}</b></div></div></div></div></div>
        </div>
      </div></section>

      <section className="faq-section" id="faq"><div className="section-inner faq-grid"><div className="faq-intro"><span className="section-kicker">FAQ</span><h2>Pertanyaan tentang Asisten Belajar</h2><p>Penjelasan singkat tentang cara kerja CodeMentor di lingkungan belajar lokal.</p><div className="faq-help"><MessageSquareText/><span><b>Masih ada pertanyaan?</b><small>Masuk dan tanyakan langsung pada tutor.</small></span><button onClick={onLogin}>Buka asisten <ArrowRight size={14}/></button></div></div>
        <div className="faq-list">{faqs.map(([question, answer], index) => <article className={faqOpen === index ? "faq-item expanded" : "faq-item"} key={question}><button onClick={() => setFaqOpen(faqOpen === index ? -1 : index)}><span>{question}</span><b>{faqOpen === index ? "−" : "+"}</b></button>{faqOpen === index && <p>{answer}</p>}</article>)}</div>
      </div></section>

      <section className="final-cta"><div className="section-inner"><span className="amber-label">MULAI BELAJAR HARI INI</span><h2>Jadikan setiap kesalahan sebagai langkah belajar.</h2><p>Tanya konsep, kirim kode, dan lihat sumber yang membantu membentuk jawaban.</p><button className="light-button" onClick={onLogin}>Mulai Gratis <ArrowRight size={16}/></button></div></section>
    </main>
    <footer className="landing-footer"><div className="section-inner footer-grid"><div className="footer-brand"><a href="#home" className="landing-brand"><span className="landing-logo"><Braces size={19}/></span>CodeMentor <b>AI</b></a><p>Asisten belajar pemrograman lokal untuk mahasiswa Teknik Informatika.</p></div><div><h4>Jelajahi</h4><a href="#home">Beranda</a><a href="#rag">Cara Kerja</a><a href="#features">Fitur</a></div><div><h4>Belajar</h4><a href="#features" onClick={() => setActiveTab(1)}>Pustaka Materi</a><a href="#features" onClick={() => setActiveTab(2)}>Ringkasan Prompt</a><a href="#faq">FAQ</a></div><div><h4>Akun</h4><button onClick={onLogin}>Login</button><button onClick={onLogin}>Daftar Gratis</button><p className="footer-note">Kecerdasan buatan · Materi kampus</p></div></div><div className="footer-bottom">© 2026 CodeMentor AI <span>Dibangun untuk mendukung proses belajar mandiri.</span></div></footer>
  </div>;
}
