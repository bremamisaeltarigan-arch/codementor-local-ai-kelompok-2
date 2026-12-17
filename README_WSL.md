# CodeMentor Local AI — Rails + React/TypeScript

Versi aktif memakai **Ruby on Rails 7.1 + SQLite** untuk backend dan **React 19 + TypeScript + Vite** untuk frontend, mengikuti stack proyek survei yang diberikan. Backend dan frontend dijalankan terpisah di WSL. Ollama menyediakan model lokal untuk chat dan RAG.

## Persiapan WSL

Pastikan tersedia Ruby **3.4.9**, Bundler, Node.js 20+ dengan npm, SQLite development headers, dan Ollama. Jika pemasangan gem SQLite gagal, pasang `build-essential` dan `libsqlite3-dev` di Ubuntu.

Model chat yang digunakan adalah `llama3.2:1b`; model embedding `embeddinggemma:latest` dipakai untuk mengindeks dan mencari potongan dokumen. Ambang kecocokan bawaan RAG adalah 0.42 (`RAG_MIN_SIMILARITY`). Jika tidak ada konteks yang melewati ambang, tutor menolak menjawab tanpa memanggil model chat.

## Materi dasar bahasa pemrograman

Materi awal mencakup Python, JavaScript, TypeScript, Java, C, C++, C#, PHP, Go, Ruby, Kotlin, dan Swift. Setiap modul membahas variabel/tipe data, percabangan, perulangan, kumpulan data, fungsi, serta contoh sintaks bahasa tersebut. Modul awal REST API, HTML/CSS, dan SQL tidak lagi menjadi materi utama. Jika database sudah pernah dibuat, jalankan `bundle exec rails db:seed` dari folder `backend` agar materi awal diperbarui.

Pada mode **Uji Latihan**, tutor memberikan satu soal, menunggu jawaban mahasiswa, lalu menganalisis jawaban, memberi skor pemahaman 0–100, dan menjelaskan bagian yang perlu diperbaiki.

Transkrip chat dapat diunduh sebagai dokumen Word-compatible (`.doc`) atau dicetak lalu disimpan sebagai PDF melalui dialog cetak browser.

Panel Admin memiliki editor materi berformat: teks tebal/miring, daftar, tabel, dan gambar JPG/PNG/WEBP/GIF. Gambar disimpan di isi materi SQLite (maksimal 2 MB per gambar dan 4 MB total per materi). Tuliskan keterangan teks untuk gambar agar keterangan itu ikut dicari oleh RAG; gambar tidak dianalisis visual oleh embedding teks.

Panel Admin juga menerima dokumen PDF, DOCX, TXT, dan MD hingga 8 MB. Backend mengekstrak teks, menyimpan file asli di SQLite, memecah materi menjadi chunks, lalu menyimpan embedding Ollama. Unggah PDF hasil scan tanpa lapisan teks tidak dapat diekstrak otomatis.

## Terminal 1 — backend Rails

```bash
cd "/mnt/d/acp/projekAI/backend"
cp .env.example .env
gem install bundler
bundle install
bundle exec rails db:prepare db:migrate db:seed
bundle exec rails server -b 0.0.0.0 -p 3000
```

Backend API tersedia pada `http://localhost:3000/api/v1`. Seed membuat akun admin dan mahasiswa serta 12 materi dasar bahasa pemrograman dan lima prompt.

## Terminal 2 — frontend React

```bash
cd "/mnt/d/acp/projekAI/frontend"
npm install
npm run dev
```

Buka `http://localhost:5173`. Vite meneruskan `/api` ke Rails pada port 3000. Alternatif dari direktori proyek utama: `npm run dev:frontend` (setelah dependensi frontend dipasang).

## Ollama, embedding, dan unggah gambar

Pastikan `ollama serve` aktif dan model chat terpasang:

```bash
ollama pull llama3.2:1b
ollama pull embeddinggemma:latest
```

`llama3.2:1b` menangani chat teks. Untuk analisis foto, siapkan model vision lalu atur `OLLAMA_VISION_MODEL` di `backend/.env`, misalnya:

```bash
ollama pull llava:7b
```

Kemudian isi `OLLAMA_VISION_MODEL=llava:7b` dan restart backend. Fitur lampiran menerima gambar serta file teks TXT, MD, CSV, dan JSON dengan batas lima file dan 5 MB total dari frontend per pesan. File teks dikirim sebagai konteks; gambar membutuhkan model vision.

## Akun demo

- Admin: `admin@kampus.ac.id` / `admin123`
- Mahasiswa: `mahasiswa@kampus.ac.id` / `mhs123`

Ganti `JWT_SECRET` dan `SECRET_KEY_BASE` sebelum penggunaan selain demo lokal. Pendaftaran publik selalu membuat role mahasiswa.

## Struktur aktif

```text
backend/       Ruby on Rails API, model, migration, seeds, dan layanan Ollama/RAG
frontend/      React + TypeScript + Vite
*_legacy/      salinan versi Node/Vanilla JavaScript sebelumnya
```


