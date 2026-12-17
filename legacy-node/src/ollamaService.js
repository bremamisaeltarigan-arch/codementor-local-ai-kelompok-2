const HEALTH_TIMEOUT_MS = 5000;
const CHAT_TIMEOUT_MS = 120000;

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function describeNetworkError(err) {
  if (err && err.name === 'AbortError') return 'OLLAMA_TIMEOUT';
  return 'OLLAMA_UNREACHABLE';
}

function ollamaError(code, message) {
  return Object.assign(new Error(message), { code });
}

async function checkOllamaHealth(baseUrl, model) {
  const startedAt = Date.now();
  try {
    const res = await fetchWithTimeout(
      baseUrl.replace(/\/$/, '') + '/api/chat',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: [], stream: false }),
      },
      HEALTH_TIMEOUT_MS
    );

    const latencyMs = Date.now() - startedAt;

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      if (res.status === 404 && /model/i.test(body)) {
        return { online: false, error: 'MODEL_MISSING' };
      }
      return { online: false, error: 'HTTP_' + res.status };
    }

    return { online: true, latencyMs };
  } catch (err) {
    return { online: false, error: describeNetworkError(err) };
  }
}

async function sendChatToOllama({
  baseUrl,
  model,
  systemPrompt,
  history,
  message,
  codeSnippet,
  language,
}) {
  const startedAt = Date.now();

  let finalMessage = message;
  if (codeSnippet) {
    finalMessage +=
      '\n\n---\n[Berkas kode ' +
      (language || '') +
      ' dari mahasiswa — analisis sesuai mode belajar]:\n```' +
      (language || '').toLowerCase() +
      '\n' +
      codeSnippet +
      '\n```';
  }

  const messages = [{ role: 'system', content: systemPrompt }];
  for (const item of history) {
    messages.push({ role: item.role, content: item.content });
  }
  messages.push({ role: 'user', content: finalMessage });

  let res;
  try {
    res = await fetchWithTimeout(
      baseUrl.replace(/\/$/, '') + '/api/chat',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages, stream: false }),
      },
      CHAT_TIMEOUT_MS
    );
  } catch (err) {
    throw ollamaError(describeNetworkError(err), 'Gagal menghubungi Ollama: ' + err.message);
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    if (res.status === 404 || /model.*not found|no such model/i.test(body)) {
      throw ollamaError('OLLAMA_MODEL_MISSING', 'Model Ollama tidak ditemukan: ' + model);
    }
    throw ollamaError(
      'OLLAMA_HTTP_ERROR',
      'Ollama merespons dengan status HTTP ' + res.status + ': ' + body.slice(0, 300)
    );
  }

  const data = await res.json();

  const reply =
    data && data.message && typeof data.message.content === 'string'
      ? data.message.content
      : data && typeof data.response === 'string'
        ? data.response
        : '';

  if (!reply.trim()) {
    throw ollamaError('OLLAMA_EMPTY_REPLY', 'Ollama mengembalikan jawaban kosong');
  }

  return { reply, responseTimeMs: Date.now() - startedAt };
}

module.exports = { checkOllamaHealth, sendChatToOllama };