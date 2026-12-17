require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const { buildSystemPrompt } = require('./src/prompts');
const { checkOllamaHealth, sendChatToOllama } = require('./src/ollamaService');

const app = express();
const PORT = process.env.PORT || 3000;
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.2:1b';

const LANGUAGES = ['Python', 'JavaScript', 'C++', 'PHP', 'Java'];
const TOPICS = [
  'Variabel & Tipe Data',
  'Percabangan Logika',
  'Perulangan / Loop',
  'Fungsi & Rekursi',
  'Array & Struktur Data',
  'Konsep OOP',
];
const MODES = ['konsep', 'debug', 'latihan'];
const MAX_MESSAGE_LENGTH = 4000;
const MAX_CODE_LENGTH = 8000;
const MAX_HISTORY_ITEMS = 30;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', async (req, res) => {
  const result = await checkOllamaHealth(OLLAMA_BASE_URL, OLLAMA_MODEL);

  if (!result.online) {
    return res.status(503).json({
      status: 'offline',
      model: OLLAMA_MODEL,
      error: result.error,
      message:
        'Layanan Ollama lokal tidak aktif. Jalankan "ollama serve" atau "ollama run ' +
        OLLAMA_MODEL +
        '" di terminal.',
    });
  }

  return res.json({
    status: 'online',
    model: OLLAMA_MODEL,
    latencyMs: result.latencyMs,
  });
});

app.post('/api/chat', async (req, res) => {
  const { message, history, language, topic, mode, codeSnippet } = req.body || {};

  const codeSnippetText =
    typeof codeSnippet === 'string' && codeSnippet.trim().length > 0
      ? codeSnippet.trim().slice(0, MAX_CODE_LENGTH)
      : null;

  if (codeSnippet && typeof codeSnippet !== 'string') {
    return res.status(400).json({ error: 'Format kode tidak valid.' });
  }

  if (
    (typeof message !== 'string' || message.trim().length === 0) &&
    !codeSnippetText
  ) {
    return res.status(400).json({
      error:
        'Pertanyaan tidak boleh kosong. Tulis pertanyaan atau tempel kode yang ingin dianalisis.',
    });
  }
  if (typeof message === 'string' && message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: 'Pertanyaan terlalu panjang (maksimal ' + MAX_MESSAGE_LENGTH + ' karakter).',
    });
  }

  const safeLanguage = LANGUAGES.includes(language) ? language : 'Python';
  const safeTopic = TOPICS.includes(topic) ? topic : TOPICS[0];
  const safeMode = MODES.includes(mode) ? mode : 'konsep';

  let safeHistory = [];
  if (Array.isArray(history)) {
    safeHistory = history
      .filter(
        (item) =>
          item &&
          typeof item === 'object' &&
          typeof item.role === 'string' &&
          typeof item.content === 'string' &&
          (item.role === 'user' || item.role === 'assistant')
      )
      .slice(-MAX_HISTORY_ITEMS)
      .map((item) => ({ role: item.role, content: item.content }));
  }

  const userMessage =
    typeof message === 'string' && message.trim().length > 0
      ? message.trim()
      : 'Tolong analisis kode berikut.';

  const systemPrompt = buildSystemPrompt(safeMode, safeLanguage, safeTopic);

  try {
    const result = await sendChatToOllama({
      baseUrl: OLLAMA_BASE_URL,
      model: OLLAMA_MODEL,
      systemPrompt,
      history: safeHistory,
      message: userMessage,
      codeSnippet: codeSnippetText,
      language: safeLanguage,
    });

    return res.json({
      reply: result.reply,
      responseTimeMs: result.responseTimeMs,
      model: OLLAMA_MODEL,
    });
  } catch (err) {
    if (err.code === 'OLLAMA_UNREACHABLE') {
      return res.status(503).json({
        error:
          'Tidak bisa menghubungi Ollama di ' +
          OLLAMA_BASE_URL +
          '. Pastikan Ollama sudah berjalan (perintah: "ollama run ' +
          OLLAMA_MODEL +
          '"), lalu coba lagi.',
      });
    }
    if (err.code === 'OLLAMA_MODEL_MISSING') {
      return res.status(503).json({
        error:
          'Model "' +
          OLLAMA_MODEL +
          '" belum tersedia. Unduh dulu dengan perintah: "ollama pull ' +
          OLLAMA_MODEL +
          '".',
      });
    }
    if (err.code === 'OLLAMA_TIMEOUT') {
      return res.status(504).json({
        error:
          'Ollama membutuhkan waktu terlalu lama. Coba pertanyaan yang lebih singkat atau gunakan model yang lebih kecil.',
      });
    }
    console.error('[API /api/chat] Error:', err.message || err);
    return res.status(500).json({
      error: 'Terjadi kesalahan di server saat memproses jawaban. Coba beberapa saat lagi.',
    });
  }
});

app.listen(PORT, () => {
  console.log('==============================================');
  console.log('  CodeMentor Local AI');
  console.log('  Buka di browser : http://localhost:' + PORT);
  console.log('  Model Ollama    : ' + OLLAMA_MODEL);
  console.log('  Alamat Ollama   : ' + OLLAMA_BASE_URL);
  console.log('==============================================');
});
