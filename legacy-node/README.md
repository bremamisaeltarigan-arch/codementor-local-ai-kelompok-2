# CodeMentor Local AI

**Pengembangan Asisten Belajar Berbasis Kecerdasan Buatan Lokal untuk Membantu Mahasiswa Teknik Informatika dalam Memahami Konsep Pemrograman**

Dashboard EdTech modern untuk belajar pemrograman secara interaktif dan bertahap, dengan mentor AI (Metode Socratik) yang berjalan **100% offline di komputer Anda** menggunakan [Ollama](https://ollama.com) — tanpa API berbayar, tanpa data yang keluar dari komputer.

## Fitur

- **3 Mode Belajar:**
  - **Pahami Konsep** — analogi dunia nyata, alur logika bertahap, contoh kode ringkas ber-komentar, dan 1 pertanyaan pemahaman.
  - **Bedah Error Kode** — tempel kode error di *Code Scratchpad*, AI menunjukkan letak kesalahan secara konseptual dan memberi petunjuk perbaikan.
  - **Uji Latihan** — AI memberi 1 soal studi kasus, menunggu jawaban, lalu memberi **skor pemahaman 1–100** dan evaluasi konstruktif.
- **Dashboard 3 kolom responsif:** sidebar kurikulum, workspace tutor AI, dan panel progres + scratchpad.
- **Kurikulum 6 modul** dengan checkbox "Sudah Dipelajari" tersimpan di `localStorage` (status bertahan walau browser ditutup).
- **5 bahasa pemrograman:** Python, JavaScript, C++, PHP, Java.
- **Statistik belajar (bento cards):** total pertanyaan, progres modul `X/6`, rata-rata waktu respons AI (ms).
- **Code Scratchpad:** editor mini monospace untuk menempel kode, dengan tombol "Kirim Kode ke AI untuk Dianalisis" (juga tersimpan di `localStorage`).
- **Export Catatan (.md):** unduh transkrip sesi belajar lengkap sebagai file Markdown rapi.
- **Dark/Light mode** (slate/zinc gelap dengan aksen indigo/emerald) + toggle.
- Chat dengan format Markdown (Marked.js), **syntax highlighting** (Highlight.js), tombol **"Salin Kode"** di setiap blok kode, quick prompt chips, indikator "AI sedang menyusun penjelasan...", dan status engine Ollama real-time (titik hijau/merah + nama model + latency).

## Prasyarat

1. **Node.js** versi 18+ — unduh di https://nodejs.org
2. **Ollama** — unduh di https://ollama.com/download (Windows, macOS, Linux)

## Langkah Menjalankan

Buka terminal / Command Prompt di folder proyek ini.

### 1. Install dependensi

```bash
npm install
```

### 2. Unduh dan jalankan model Ollama

```bash
ollama pull llama3.2:1b
ollama run llama3.2:1b
```

Perintah `pull` mengunduh model (±1,3 GB, sekali saja). Perintah `run` membuka sesi chat di terminal — ketik `/bye` untuk keluar. **Aplikasi Ollama tetap berjalan di latar belakang.** Jika belum, jalankan `ollama serve` di terminal terpisah.

### 3. Buat file konfigurasi

Salin `.env.example` menjadi `.env`:

**Windows (Command Prompt):**

```cmd
copy .env.example .env
```

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Isi bawaan sudah sesuai:

```env
PORT=3000
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:1b
```

### 4. Jalankan aplikasi

```bash
npm start
```

### 5. Buka di browser

```
http://localhost:3000
```

Perhatikan **Card Status Engine** di sidebar kiri:
- **Ollama Online** (titik hijau berkedip) — siap digunakan, lengkap dengan nama model dan latency.
- **Ollama Offline** (titik merah) — Ollama belum berjalan. Ulangi langkah 2, lalu klik "Periksa Ulang".

## Struktur Proyek

```
.
├── package.json           # Dependensi & perintah npm
├── .env.example           # Contoh konfigurasi (salin jadi .env)
├── server.js              # Express: static files + API /api/health & /api/chat
├── src/
│   ├── prompts.js         # System prompt mentor AI (Metode Socratik, 3 mode)
│   └── ollamaService.js   # Komunikasi dengan API Ollama lokal
└── public/
    ├── index.html         # Dashboard 3 kolom (Tailwind, Lucide, Marked, Highlight.js via CDN)
    ├── style.css          # Gaya kustom (bubble chat, code block, bento cards, animasi)
    └── app.js             # Logika chat, render markdown, statistik, export, localStorage
```

## API

| Endpoint | Metode | Keterangan |
|---|---|---|
| `/api/health` | GET | Status Ollama (`online`/`offline`), nama model, latency (ms) |
| `/api/chat` | POST | Terima `{ message, history, language, topic, mode, codeSnippet }`, balas `{ reply, responseTimeMs, model }` |

Server mengembalikan **HTTP 503** jika Ollama belum dijalankan, dengan pesan Bahasa Indonesia yang menjelaskan cara memperbaikinya.

## Catatan CDN

Aplikasi memakai Tailwind CSS, Lucide Icons, Marked.js, dan Highlight.js melalui CDN, sehingga **butuh koneksi internet saat pertama kali membuka halaman**. Semua kecerdasan buatan tetap 100% lokal via Ollama — tidak ada data pertanyaan Anda yang dikirim ke internet.

## Pertanyaan Umum

**Jawaban AI lambat.** Model 1B berjalan penuh di CPU/GPU lokal; jawaban panjang bisa 10–60 detik tergantung komputer. Gunakan pertanyaan lebih singkat, atau model lebih besar (mis. `llama3.2:3b`) jika komputer kuat — ubah `OLLAMA_MODEL` di `.env`, jalankan `ollama pull <model>`, lalu restart server.

**Muncul "Ollama Offline".** Pastikan Ollama berjalan (ikon di system tray Windows) atau jalankan `ollama serve`, lalu klik "Periksa Ulang".

**Progres modul hilang?** Progres modul & scratchpad tersimpan di `localStorage` browser sehingga bertahan lintas sesi. Hanya riwayat chat yang dibersihkan saat "Reset Sesi" atau tab ditutup.
