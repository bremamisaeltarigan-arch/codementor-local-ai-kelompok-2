(function () {
  'use strict';

  /* ================= Element references ================= */
  var messagesEl = document.getElementById('messages');
  var messageInput = document.getElementById('messageInput');
  var chatForm = document.getElementById('chatForm');
  var sendBtn = document.getElementById('sendBtn');
  var loadingEl = document.getElementById('loadingIndicator');
  var errorBanner = document.getElementById('errorBanner');
  var engineDot = document.getElementById('engineDot');
  var engineLabel = document.getElementById('engineLabel');
  var engineDetail = document.getElementById('engineDetail');
  var recheckBtn = document.getElementById('recheckBtn');
  var themeToggle = document.getElementById('themeToggle');
  var resetBtn = document.getElementById('resetBtn');
  var exportBtn = document.getElementById('exportBtn');
  var scratchpad = document.getElementById('scratchpad');
  var clearScratchBtn = document.getElementById('clearScratchBtn');
  var analyzeCodeBtn = document.getElementById('analyzeCodeBtn');
  var statQuestions = document.getElementById('statQuestions');
  var statModules = document.getElementById('statModules');
  var statLatency = document.getElementById('statLatency');
  var moduleList = document.getElementById('moduleList');
  var langGroup = document.getElementById('langGroup');
  var headerTopic = document.getElementById('headerTopic');
  var headerLang = document.getElementById('headerLang');
  var collapseBtn = document.getElementById('collapseBtn');
  var expandBtn = document.getElementById('expandBtn');
  var mobileMenuBtn = document.getElementById('mobileMenuBtn');
  var closeRightBtn = document.getElementById('closeRightBtn');

  var MODE_LABELS = { konsep: 'Pahami Konsep', debug: 'Bedah Error Kode', latihan: 'Uji Latihan' };

  var MODULES = [
    'Variabel & Tipe Data',
    'Percabangan Logika',
    'Perulangan / Loop',
    'Fungsi & Rekursi',
    'Array & Struktur Data',
    'Konsep OOP',
  ];

  var TOPIC_ALIASES = {
    'Variabel & Tipe Data': 'Variabel & Tipe Data',
    'Percabangan Logika': 'Percabangan Logika',
    'Percabangan If-Else': 'Percabangan Logika',
    'Perulangan / Loop': 'Perulangan / Loop',
    'Perulangan Loop': 'Perulangan / Loop',
    'Fungsi & Rekursi': 'Fungsi & Rekursi',
    'Fungsi & Parameter': 'Fungsi & Rekursi',
    'Array & Struktur Data': 'Array & Struktur Data',
    'Array & List': 'Array & Struktur Data',
    'Konsep OOP': 'Konsep OOP',
    'Pemrograman Berorientasi Objek (OOP)': 'Konsep OOP',
  };

  /* ================= State ================= */
  var state = {
    language: 'Python',
    topic: MODULES[0],
    mode: 'konsep',
    history: [],
    questionCount: 0,
    latencySum: 0,
    latencyCount: 0,
    doneModules: [],
    isSending: false,
  };

  /* ================= Persistence ================= */
  function persist() {
    try {
      localStorage.setItem('codementor-state', JSON.stringify({
        language: state.language,
        topic: state.topic,
        mode: state.mode,
        questionCount: state.questionCount,
        latencySum: state.latencySum,
        latencyCount: state.latencyCount,
        doneModules: state.doneModules,
      }));
      sessionStorage.setItem('codementor-history', JSON.stringify(state.history.slice(-40)));
    } catch (e) { /* storage unavailable */ }
  }

  function restore() {
    try {
      var saved = JSON.parse(localStorage.getItem('codementor-state') || '{}');
      if (saved.language) state.language = saved.language;
      if (saved.topic) state.topic = TOPIC_ALIASES[saved.topic] || saved.topic;
      if (saved.mode && MODE_LABELS[saved.mode]) state.mode = saved.mode;
      if (typeof saved.questionCount === 'number') state.questionCount = saved.questionCount;
      if (typeof saved.latencySum === 'number') state.latencySum = saved.latencySum;
      if (typeof saved.latencyCount === 'number') state.latencyCount = saved.latencyCount;
      if (Array.isArray(saved.doneModules)) state.doneModules = saved.doneModules.filter(function (t) { return MODULES.indexOf(t) !== -1; });
      var hist = JSON.parse(sessionStorage.getItem('codementor-history') || '[]');
      if (Array.isArray(hist)) state.history = hist;
    } catch (e) { /* ignore corrupt state */ }
  }

  /* ================= Theme ================= */
  function applyTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    var hljsLink = document.getElementById('hljsTheme');
    if (hljsLink) {
      hljsLink.href = dark
        ? 'https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github-dark.min.css'
        : 'https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github.min.css';
    }
    try { localStorage.setItem('codementor-theme', dark ? 'dark' : 'light'); } catch (e) { /* */ }
  }

  themeToggle.addEventListener('click', function () {
    applyTheme(!document.documentElement.classList.contains('dark'));
    lucide.createIcons();
  });

  /* ================= Markdown + code blocks ================= */
  marked.setOptions({ gfm: true, breaks: true });

  function buildCodeBlock(lang, rawCode) {
    var wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';

    var bar = document.createElement('div');
    bar.className = 'code-block-bar';
    var label = document.createElement('span');
    label.textContent = lang || 'kode';
    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-btn';
    copyBtn.innerHTML = '<i data-lucide="copy" style="width:12px;height:12px"></i> Salin Kode';
    copyBtn.addEventListener('click', function () { copyCode(rawCode, copyBtn); });
    bar.appendChild(label);
    bar.appendChild(copyBtn);

    var pre = document.createElement('pre');
    var codeEl = document.createElement('code');
    codeEl.className = 'hljs';
    if (lang && hljs.getLanguage(lang)) codeEl.classList.add('language-' + lang);
    codeEl.textContent = rawCode;
    if (window.hljs) {
      try { hljs.highlightElement(codeEl); } catch (e) { /* fall back to plain text */ }
    }
    pre.appendChild(codeEl);

    wrap.appendChild(bar);
    wrap.appendChild(pre);
    return wrap;
  }

  function copyCode(code, btn) {
    function done() {
      btn.classList.add('copied');
      btn.innerHTML = '<i data-lucide="check" style="width:12px;height:12px"></i> Tersalin!';
      lucide.createIcons();
      setTimeout(function () {
        btn.classList.remove('copied');
        btn.innerHTML = '<i data-lucide="copy" style="width:12px;height:12px"></i> Salin Kode';
        lucide.createIcons();
      }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done, done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
      done();
    }
  }

  function renderMarkdown(raw) {
    var container = document.createElement('div');
    container.className = 'md-body';

    var html = marked.parse(raw || '');
    container.innerHTML = html;

    // Security: strip any raw HTML that Marked passed through
    container.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach(function (el) { el.remove(); });
    container.querySelectorAll('*').forEach(function (el) {
      Array.from(el.attributes).forEach(function (attr) {
        if (/^on/i.test(attr.name) || /^javascript:/i.test(el.getAttribute('href') || el.getAttribute('src') || '')) {
          el.removeAttribute(attr.name);
        }
      });
    });

    // Upgrade plain <pre><code> into wrapped code blocks with copy buttons
    container.querySelectorAll('pre > code').forEach(function (codeEl) {
      var pre = codeEl.parentElement;
      var langClass = (codeEl.className.match(/language-([\w+#-]+)/) || [])[1];
      var langLabel = langClass || 'kode';
      var wrap = buildCodeBlock(langLabel, codeEl.textContent);
      pre.replaceWith(wrap);
    });

    return container;
  }

  /* ================= Messages & stats ================= */
  function fmtTime() {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function addMessage(role, content, latencyMs) {
    var welcome = messagesEl.querySelector('.welcome');
    if (welcome) welcome.remove();

    var bubble = document.createElement('div');
    bubble.className = 'msg msg--' + role;

    if (role === 'user') {
      bubble.textContent = content;
    } else {
      bubble.appendChild(renderMarkdown(content));
    }

    var meta = document.createElement('div');
    meta.className = 'msg-meta';
    var time = document.createElement('span');
    time.textContent = fmtTime();
    meta.appendChild(time);
    if (role === 'assistant' && typeof latencyMs === 'number') {
      var lat = document.createElement('span');
      lat.className = 'latency-pill';
      lat.textContent = latencyMs + ' ms';
      meta.appendChild(lat);
    }
    bubble.appendChild(meta);

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    lucide.createIcons();
  }

  function updateStats() {
    statQuestions.textContent = String(state.questionCount);
    statModules.textContent = state.doneModules.length + '/6';
    statLatency.textContent = state.latencyCount
      ? String(Math.round(state.latencySum / state.latencyCount))
      : '—';
    lucide.createIcons();
  }

  function showError(msg) {
    errorBanner.textContent = msg;
    errorBanner.classList.remove('hidden');
  }
  function hideError() {
    errorBanner.classList.add('hidden');
  }

  function setSending(on) {
    state.isSending = on;
    sendBtn.disabled = on;
    loadingEl.classList.toggle('hidden', !on);
    if (on) messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function updateHeaders() {
    headerTopic.textContent = state.topic;
    headerLang.textContent = state.language;
  }

  /* ================= Health check ================= */
  function renderEngine(stateName, detail) {
    var dot = engineDot;
    dot.className = 'w-2.5 h-2.5 rounded-full';
    if (stateName === 'online') {
      dot.classList.add('bg-emerald-500', 'animate-pulse');
      engineLabel.textContent = 'Ollama Online';
      engineLabel.className = 'text-sm font-semibold text-emerald-600 dark:text-emerald-400';
    } else if (stateName === 'offline') {
      dot.classList.add('bg-rose-500');
      engineLabel.textContent = 'Ollama Offline';
      engineLabel.className = 'text-sm font-semibold text-rose-600 dark:text-rose-400';
    } else {
      dot.classList.add('bg-amber-400', 'animate-pulse');
      engineLabel.textContent = 'Memeriksa...';
      engineLabel.className = 'text-sm font-semibold';
    }
    engineDetail.textContent = detail || '';
  }

  function checkHealth() {
    renderEngine('checking', 'Menghubungi Ollama lokal...');
    fetch('/api/health')
      .then(function (res) { return res.json().then(function (d) { return { ok: res.ok, d: d }; }); })
      .then(function (r) {
        if (r.ok && r.d.status === 'online') {
          renderEngine('online', 'Model: ' + r.d.model + ' • Latency: ' + r.d.latencyMs + ' ms');
        } else {
          renderEngine('offline', r.d.message || 'Ollama tidak dapat dihubungi.');
        }
      })
      .catch(function () {
        renderEngine('offline', 'Server lokal tidak aktif. Jalankan "npm start".');
      });
  }

  /* ================= Send chat ================= */
  function sendMessage(messageText, codeSnippet) {
    if (state.isSending) return;
    var text = (messageText || '').trim();
    var code = (codeSnippet || '').trim();
    if (!text && !code) return;

    hideError();
    setSending(true);

    var userDisplay = text || 'Tolong analisis kode berikut.';
    addMessage('user', code ? userDisplay + '\n[+ kode di scratchpad: ' + code.split('\n').length + ' baris]' : userDisplay);

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text || 'Tolong analisis kode berikut.',
        history: state.history,
        language: state.language,
        topic: state.topic,
        mode: state.mode,
        codeSnippet: code || null,
      }),
    })
      .then(function (res) { return res.json().then(function (d) { return { ok: res.ok, d: d }; }); })
      .then(function (r) {
        if (r.ok && r.d.reply) {
          addMessage('assistant', r.d.reply, r.d.responseTimeMs);
          state.questionCount += 1;
          state.latencySum += r.d.responseTimeMs || 0;
          state.latencyCount += 1;
          state.history.push({ role: 'user', content: userDisplay });
          state.history.push({ role: 'assistant', content: r.d.reply });
          persist();
          updateStats();
        } else {
          showError(r.d.error || 'Terjadi kesalahan yang tidak diketahui.');
        }
      })
      .catch(function () {
        showError('Tidak dapat menghubungi server lokal. Pastikan "npm start" berjalan.');
      })
      .then(function () {
        setSending(false);
        messageInput.focus();
      });
  }

  chatForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = messageInput.value;
    messageInput.value = '';
    autoResize();
    sendMessage(v, null);
  });

  messageInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      chatForm.requestSubmit();
    }
  });

  function autoResize() {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 160) + 'px';
  }
  messageInput.addEventListener('input', autoResize);

  /* ================= Sidebar controls ================= */
  langGroup.addEventListener('click', function (e) {
    var btn = e.target.closest('.lang-badge');
    if (!btn) return;
    state.language = btn.dataset.lang;
    langGroup.querySelectorAll('.lang-badge').forEach(function (b) { b.classList.toggle('active', b === btn); });
    updateHeaders();
    persist();
  });

  document.querySelectorAll('.mode-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.mode = chip.dataset.mode;
      document.querySelectorAll('.mode-chip').forEach(function (c) { c.classList.toggle('active', c === chip); });
      persist();
      lucide.createIcons();
    });
  });

  document.querySelectorAll('.quick-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      messageInput.value = chip.dataset.prompt;
      autoResize();
      messageInput.focus();
    });
  });

  /* ================= Modules / curriculum ================= */
  function renderModules() {
    moduleList.innerHTML = '';
    MODULES.forEach(function (name, idx) {
      var li = document.createElement('li');
      li.className = 'module-item' + (state.doneModules.indexOf(name) !== -1 ? ' done' : '') + (state.topic === name ? ' active-topic' : '');

      var check = document.createElement('span');
      check.className = 'module-check';
      check.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      check.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleModule(name);
      });

      var num = document.createElement('span');
      num.className = 'module-num';
      num.textContent = String(idx + 1);

      var label = document.createElement('span');
      label.className = 'module-name';
      label.textContent = name;
      label.addEventListener('click', function () {
        state.topic = name;
        renderModules();
        updateHeaders();
        persist();
      });

      li.appendChild(check);
      li.appendChild(num);
      li.appendChild(label);
      moduleList.appendChild(li);
    });
    updateStats();
  }

  function toggleModule(name) {
    var i = state.doneModules.indexOf(name);
    if (i === -1) state.doneModules.push(name);
    else state.doneModules.splice(i, 1);
    renderModules();
    persist();
  }

  /* ================= Scratchpad ================= */
  try {
    scratchpad.value = localStorage.getItem('codementor-scratchpad') || '';
  } catch (e) { /* */ }
  scratchpad.addEventListener('input', function () {
    try { localStorage.setItem('codementor-scratchpad', scratchpad.value); } catch (e) { /* */ }
  });
  clearScratchBtn.addEventListener('click', function () {
    scratchpad.value = '';
    try { localStorage.removeItem('codementor-scratchpad'); } catch (e) { /* */ }
    scratchpad.focus();
  });
  analyzeCodeBtn.addEventListener('click', function () {
    var code = scratchpad.value.trim();
    if (!code) {
      showError('Scratchpad masih kosong. Tempel dulu kode yang ingin dianalisis.');
      return;
    }
    hideError();
    if (state.mode === 'debug') {
      sendMessage('', code);
    } else {
      sendMessage('Tolong analisis dan beri masukan untuk kode yang saya tempel di scratchpad berikut.', code);
    }
  });

  /* ================= Export & reset ================= */
  function exportMarkdown() {
    var lines = [
      '# Catatan Belajar — CodeMentor Local AI',
      '',
      '- **Tanggal:** ' + new Date().toLocaleString('id-ID'),
      '- **Bahasa:** ' + state.language,
      '- **Topik:** ' + state.topic,
      '- **Mode:** ' + MODE_LABELS[state.mode],
      '- **Pertanyaan diajukan:** ' + state.questionCount,
      '- **Modul selesai:** ' + state.doneModules.length + '/6' + (state.doneModules.length ? ' (' + state.doneModules.join(', ') + ')' : ''),
      '- **Rata-rata respons AI:** ' + (state.latencyCount ? Math.round(state.latencySum / state.latencyCount) + ' ms' : '—'),
      '',
      '---',
      '',
      '# Transkrip Percakapan',
      '',
    ];
    if (state.history.length === 0) {
      lines.push('_Belum ada percakapan pada sesi ini._');
    }
    state.history.forEach(function (m) {
      lines.push(m.role === 'user' ? '## 🧑 Mahasiswa' : '## 🤖 CodeMentor AI');
      lines.push('');
      lines.push(m.content);
      lines.push('');
    });

    var blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'catatan-belajar-codementor-' + new Date().toISOString().slice(0, 10) + '.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  exportBtn.addEventListener('click', exportMarkdown);

  resetBtn.addEventListener('click', function () {
    state.history = [];
    state.questionCount = 0;
    state.latencySum = 0;
    state.latencyCount = 0;
    try { sessionStorage.removeItem('codementor-history'); } catch (e) { /* */ }
    persist();
    updateStats();
    messagesEl.innerHTML =
      '<div class="welcome max-w-md mx-auto text-center mt-10">' +
      '<div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-indigo-500/25">&lt;/&gt;</div>' +
      '<h3 class="mt-4 font-bold text-lg">Sesi baru dimulai</h3>' +
      '<p class="mt-1 text-sm text-slate-500 dark:text-zinc-400">Riwayat percakapan sudah dibersihkan. Progres modul dan scratchpad tetap tersimpan.</p>' +
      '</div>';
    hideError();
    lucide.createIcons();
    messageInput.focus();
  });

  /* ================= Layout toggles ================= */
  collapseBtn.addEventListener('click', function () {
    document.body.classList.add('sidebar-collapsed');
    lucide.createIcons();
  });
  expandBtn.addEventListener('click', function () {
    document.body.classList.remove('sidebar-collapsed');
  });
  mobileMenuBtn.addEventListener('click', function () {
    document.body.classList.toggle('sidebar-collapsed');
  });
  closeRightBtn.addEventListener('click', function () {
    document.body.classList.add('right-panel-hidden');
  });

  recheckBtn.addEventListener('click', checkHealth);

  /* ================= Init ================= */
  (function init() {
    var savedTheme = null;
    try { savedTheme = localStorage.getItem('codementor-theme'); } catch (e) { /* */ }
    var dark = savedTheme ? savedTheme === 'dark' : document.documentElement.classList.contains('dark');
    applyTheme(dark);

    restore();

    // Reflect restored state into UI
    langGroup.querySelectorAll('.lang-badge').forEach(function (b) {
      b.classList.toggle('active', b.dataset.lang === state.language);
    });
    document.querySelectorAll('.mode-chip').forEach(function (c) {
      c.classList.toggle('active', c.dataset.mode === state.mode);
    });

    renderModules();
    updateHeaders();
    updateStats();

    if (state.history.length > 0) {
      state.history.forEach(function (m) {
        if (m.role === 'user') addMessage('user', m.content);
        else addMessage('assistant', m.content);
      });
    }

    checkHealth();
    lucide.createIcons();
    messageInput.focus();
  })();
})();
