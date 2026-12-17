# Project memory

## Product intent & audience

- App: **"CodeMentor Local AI"** — an AI programming tutor for Informatics Engineering students, built for the thesis "Pengembangan Asisten Belajar Berbasis Kecerdasan Buatan Lokal untuk Membantu Mahasiswa Teknik Informatika dalam Memahami Konsep Pemrograman" (Indonesian-language UI).
- Goal: help students understand programming concepts step-by-step; AI must never hand out complete solutions without explaining logic (Socratic mentor persona).
- Three learning modes: `Pahami Konsep` (konsep: real-world analogies, commented code, closing comprehension question), `Bedah Error Kode` (debug: conceptual line/logic analysis of student's `codeSnippet` + fix hints, not full fixes), `Uji Latihan` (latihan: one case-study exercise, then scoring 1–100 with constructive evaluation).
- Language options: Python, JavaScript, C++, PHP, Java. 6 curriculum modules: Variabel & Tipe Data, Percabangan Logika, Perulangan/Loop, Fungsi & Rekursi, Array & Struktur Data, Konsep OOP.

## Brand personality & voice

- Tutor persona: patient, structured "asisten dosen" / programming mentor speaking Indonesian; guided, Socratic-leaning, encourages reflection over giving answers.

## Visual design & UX direction

- Modern EdTech dashboard, dark theme (slate/zinc with indigo/emerald accents) + light-mode toggle button.
- Responsive 3-column layout (collapses on small screens):
  - **Left sidebar:** logo + "CodeMentor AI" + "100% Offline Local AI" badge; Ollama engine status card (pulsing green/red dot, model name, latency); language picker with visual badges; curriculum module list with "Sudah Dipelajari" checkboxes persisted in `localStorage`.
  - **Center panel:** header showing active topic, language, mode selector; chat bubbles distinct student vs AI; Markdown rendering, syntax-highlighted code blocks with "Salin Kode" copy button (top-right of each block); quick-prompt chips ("Beri analogi sehari-hari", "Jelaskan baris per baris", "Beri 1 soal latihan", "Rangkum poin penting"); auto-resize textarea (Enter send, Shift+Enter newline); animated "AI sedang menyusun penjelasan..." loading state.
  - **Right panel:** bento-card session stats (total questions, module progress X/6, avg AI response time ms); monospace Code Scratchpad with "Kirim Kode ke AI untuk Dianalisis" button; "Export Catatan (.md)" download; "Reset Sesi" button.

## Decisions, constraints & rationale

- Stack: Node.js + Express, Vanilla HTML/CSS/JS frontend, no database, runs locally on Windows. CDNs used: Tailwind CSS, Lucide Icons, Marked.js, Highlight.js (internet needed to load CDN on first open; AI itself stays fully local via Ollama).
- AI via local Ollama (`http://localhost:11434/api/chat`), default model `llama3.2:1b`; `.env` config: `PORT`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`.
- Server on port 3000, serves `public/` statically.
- API: `GET /api/health` (Ollama status online/offline, model, latency ms); `POST /api/chat` accepts `{ message, history, language, topic, mode, codeSnippet }` — `codeSnippet` is auto-attached to the prompt in debug mode.
- Folder structure: `package.json`, `.env.example`, `server.js`, `src/prompts.js` (Indonesian Socratic system prompts), `src/ollamaService.js`, `public/` (index.html, style.css, app.js), `README.md`.
- README setup: `npm install` → `ollama pull llama3.2:1b` → `ollama run llama3.2:1b` → copy `.env.example` to `.env` → `npm start` → open `http://localhost:3000`.
- In sandboxed preview, status shows "Ollama Offline" until Ollama runs on the user's machine.

## Open questions & assumptions

- Assumed single-user local usage; no auth or server-side persistence; module progress in `localStorage`, chat history in session memory.
- Open: whether chat history should persist (localStorage or server-side) or if session-only is sufficient.
- Open: whether more models/topics/languages will be added; current dropdowns/lists are fixed.
- Open: whether CDN dependencies should eventually be vendored locally for fully offline UI.