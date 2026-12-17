function buildSystemPrompt({ language, topic, mode, codeSnippet }) {
  let contextNote = '';

  if (codeSnippet) {
    contextNote = `Pengguna juga menyertakan potongan kode (${language || 'umum'}) untuk diperiksa atau dibahas.`;
  } else if (mode === 'debug') {
    contextNote = `Pengguna sedang berada di tab Bedah Error Kode (${language || 'umum'}). Bantu temukan error dan berikan perbaikannya.`;
  } else if (mode === 'latihan') {
    contextNote = `Pengguna sedang berada di tab Uji Latihan (${language || 'umum'} - ${topic || 'Pemrograman'}).`;
  }

  return [
    'Kamu adalah asisten AI lokal yang cerdas, ramah, dan serba bisa.',
    'Jawab pertanyaan pengguna secara langsung, jelas, lengkap, dan akurat sesuai apa yang ditanyakan.',
    'Jika pengguna bertanya tentang hal umum di luar topik pemrograman, tetap jawab dengan baik tanpa memaksakan topik pemrograman.',
    'Jika pengguna meminta kode program atau penjelasan konsep, berikan jawaban lengkap dan mudah dipahami dalam bahasa Indonesia.',
    contextNote,
  ]
    .filter(Boolean)
    .join('\n');
}

module.exports = { buildSystemPrompt };