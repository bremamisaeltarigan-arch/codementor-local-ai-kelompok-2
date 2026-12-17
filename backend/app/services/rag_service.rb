# Mengambil chunk dokumen relevan dan menolak konteks dengan skor rendah.
require "cgi"
require "json"

class RagService
  REFUSAL = "Maaf, informasi tersebut tidak ditemukan dalam materi atau dokumen yang tersedia di Pustaka Materi.".freeze
  MINIMUM_SCORE = 0.55
  EMBEDDING_WEIGHT = 0.7
  KEYWORD_WEIGHT = 0.3
  STOP_WORDS = %w[apa apakah saja yang di dari dan atau untuk dengan dalam pada tentang jelaskan jelaskanlah sebutkan uraikan modul materi nomor ke].freeze
  def self.retrieve(query)
    documents = LearningModule.all.to_a
    return empty_result("empty") if documents.empty?
    documents.each do |record|
      stale = record.rag_index_version.to_i != DocumentIndexService::INDEX_VERSION ||
        record.document_chunks.none? || record.document_chunks.where.not(index_version: DocumentIndexService::INDEX_VERSION).exists?
      DocumentIndexService.index!(record) if stale
    rescue StandardError
      next
    end
    chunks = all_chunks(documents)
    return empty_result("empty") if chunks.empty?
    embedding_scores, method = score_chunks(query, chunks)
    references = chunks.map(&:learning_module).uniq(&:id).to_h do |record|
      searchable = "#{record.title} #{record.category} #{record.source_filename}"
      [record.id, module_references(searchable)]
    end
    keyword_scores = keyword_scores(query, chunks, references)
    scores = combine_scores(query, chunks, embedding_scores, keyword_scores, references)
    threshold = [MINIMUM_SCORE, ENV.fetch("RAG_MIN_SIMILARITY", MINIMUM_SCORE.to_s).to_f].max
    sources_for(chunks, scores, "Hybrid · #{method}", threshold)
  end

  def self.sources_for(chunks, scores, method, threshold)
    ranked = chunks.zip(scores || []).map { |chunk, score| [chunk, score.to_f] }
      .select { |_chunk, score| score >= threshold }
      .sort_by { |_chunk, score| -score }.first(5)
    documents = ranked.group_by { |chunk, _score| chunk.learning_module.id }.values
      .sort_by { |group| -group.map(&:last).max }.first(2)
    sources = documents.map do |group|
      record = group.first.first.learning_module
      excerpts = group.map { |chunk, _score| chunk.content }.uniq
      { "id" => record.id, "title" => record.title, "category" => record.category,
        "source_filename" => record.source_filename, "content" => excerpts.join("\n\n"),
        "similarity" => (group.map(&:last).max.clamp(0, 1) * 100).round }
    end
    context = sources.map { |source| "[DOKUMEN: #{source['title']} · #{source['similarity']}%]\n#{source['content']}" }.join("\n\n")
    { sources: sources, context: context, method: method, matched: sources.any? }
  end

  def self.all_chunks(documents)
    documents.flat_map do |record|
      next [] unless record.rag_index_version.to_i == DocumentIndexService::INDEX_VERSION
      saved = record.document_chunks.where(index_version: DocumentIndexService::INDEX_VERSION).to_a
      saved
    end
  end

  def self.score_chunks(query, chunks)
    query_vector = OllamaService.embedding(query)
    vectors = chunks.map do |chunk|
      chunk.embedding.present? ? JSON.parse(chunk.embedding) : OllamaService.embedding(embedding_text(chunk))
    end
    [vectors.map { |vector| cosine(query_vector, vector) }, "Ollama embeddings"]
  rescue StandardError
    [tfidf(query, chunks), "TF-IDF fallback"]
  end

  def self.tfidf(query, chunks)
    texts = chunks.map { |chunk| "#{chunk.learning_module.title} #{chunk.learning_module.category} #{chunk.content}" }
    tokens = [query, *texts].map { |text| text.downcase.scan(/[[:alnum:]_]+/) }
    frequency = Hash.new(0)
    tokens.drop(1).each { |set| set.uniq.each { |term| frequency[term] += 1 } }
    vocabulary = tokens.flatten.uniq
    vectors = tokens.map do |set|
      counts = set.tally
      vocabulary.map { |term| counts[term].to_f / [set.length, 1].max * Math.log(1 + chunks.length.to_f / (1 + frequency[term])) }
    end
    vectors.drop(1).map { |vector| cosine(vectors.first, vector) }
  end

  def self.keyword_scores(query, chunks, references)
    terms = query_terms(query)
    return Array.new(chunks.length, 0.0) if terms.empty?

    chunks.map do |chunk|
      record = chunk.learning_module
      searchable = normalize("#{record.title} #{record.category} #{record.source_filename} #{chunk.content}")
      reference = module_reference(query)
      candidate_references = references_for(chunk, references)
      next 0.0 if reference && candidate_references.any? && !candidate_references.include?(reference)

      matched = terms.count { |term| searchable.match?(/(?:\A|[^[:alnum:]])#{Regexp.escape(term)}(?:\z|[^[:alnum:]])/) }
      score = matched.to_f / terms.length
      score += 0.2 if reference && candidate_references.include?(reference)
      phrase = normalize(query).gsub(/\b(?:#{STOP_WORDS.join('|')})\b/, " ").squeeze(" ").strip
      score += 0.1 if phrase.length > 3 && searchable.include?(phrase)
      [score, 1.0].min
    end
  end

  def self.combine_scores(query, chunks, embedding_scores, keywords, references)
    chunks.each_with_index.map do |chunk, index|
      embedding = embedding_scores[index].to_f.clamp(0, 1)
      keyword = keywords[index].to_f
      reference = module_reference(query)
      refs = references_for(chunk, references)
      next 0.0 if reference && refs.any? && !refs.include?(reference)
      (embedding * EMBEDDING_WEIGHT) + (keyword * KEYWORD_WEIGHT)
    end
  end

  def self.query_terms(query)
    normalize(query).scan(/[[:alnum:]_]+/).reject do |term|
      STOP_WORDS.include?(term) || term.length < 3 || term.match?(/\A\d+\z/)
    end.uniq
  end

  def self.normalize(text)
    text.to_s.downcase.gsub(/[^[:alnum:]_\s]/, " ").squeeze(" ").strip
  end

  def self.module_reference(text)
    text.to_s.match(/\bmodul\s*(?:ke[- ]?)?(\d{1,3})\b/i)&.captures&.first&.to_i
  end

  def self.module_references(text)
    text.to_s.scan(/\bmodul\s*(?:ke[- ]?)?(\d{1,3})\b/i).flatten.map(&:to_i).uniq
  end

  def self.references_for(chunk, references)
    metadata_refs = references[chunk.learning_module.id] || []
    metadata_refs.presence || module_references(chunk.content)
  end

  def self.cosine(left, right)
    dot = left.zip(right).sum { |a, b| a * b }
    norm = Math.sqrt(left.sum { |value| value * value } * right.sum { |value| value * value })
    norm.zero? ? 0 : dot / norm
  end

  def self.embedding_text(chunk)
    "#{chunk.learning_module.title} · #{chunk.learning_module.category}\n#{chunk.content}"
  end

  def self.plain_content(html)
    text = html.to_s.gsub(/<img\b[^>]*>/i) { |tag| " [Gambar: #{tag[/\balt=[\"']([^\"']*)[\"']/i, 1] || 'tanpa keterangan'}] " }
    text = text.gsub(/<\/(td|th)>/i, " | ").gsub(/<\/(tr|p|h[1-6]|li|blockquote)>/i, "\n").gsub(/<br\s*\/?\s*>/i, "\n")
    tags = /<\/?(?:p|br|strong|b|em|i|u|ul|ol|li|h[1-6]|blockquote|pre|code|table|thead|tbody|tr|th|td|img)\b[^>]*>/i
    CGI.unescapeHTML(text.gsub(tags, " ")).gsub(/[ \t]+/, " ").gsub(/\n\s+/, "\n").strip
  end

  def self.empty_result(method)
    { sources: [], context: "", method: method, matched: false }
  end
  private_class_method :all_chunks, :tfidf, :cosine, :embedding_text, :plain_content, :empty_result,
    :keyword_scores, :combine_scores, :query_terms, :normalize, :module_reference, :module_references, :references_for
end
