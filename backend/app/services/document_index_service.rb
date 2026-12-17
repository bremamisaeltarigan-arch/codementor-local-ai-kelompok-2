# Membagi materi per bagian menjadi chunk fokus dan menyimpan embedding-nya.
require "json"
require "sqlite3"

class DocumentIndexService
  INDEX_VERSION = 2
  CHUNK_SIZE = 700
  OVERLAP_SIZE = 100
  EMBEDDING_BATCH_SIZE = 32

  def self.index!(module_record)
    with_busy_retry { module_record.update_column(:rag_index_version, 0) }
    chunks = split(RagService.send(:plain_content, module_record.content))
    raise "Materi tidak memiliki teks yang bisa diindeks." if chunks.empty?
    with_busy_retry { module_record.document_chunks.delete_all }
    chunks.each_slice(EMBEDDING_BATCH_SIZE).with_index do |batch, batch_number|
      prompts = batch.map { |chunk| "#{module_record.title} · #{module_record.category}\n#{chunk}" }
      vectors = OllamaService.embeddings(prompts)
      with_busy_retry do
        module_record.class.transaction do
          batch.each_with_index do |chunk, offset|
            position = (batch_number * EMBEDDING_BATCH_SIZE) + offset
            module_record.document_chunks.create!(position: position, content: chunk,
              embedding: JSON.generate(vectors[offset]), index_version: INDEX_VERSION)
          end
        end
      end
    end
    with_busy_retry { module_record.update_column(:rag_index_version, INDEX_VERSION) }
    chunks.length
  end

  def self.with_busy_retry(max_attempts: 5)
    attempts = 0
    yield
  rescue ActiveRecord::StatementInvalid, SQLite3::BusyException => error
    raise unless locked_database?(error)
    attempts += 1
    raise if attempts >= max_attempts
    sleep([0.1 * (2**attempts), 1.0].min)
    retry
  end

  def self.locked_database?(error)
    current = error
    while current
      return true if current.is_a?(SQLite3::BusyException) || current.message.include?("database is locked")
      current = current.cause
    end
    false
  end

  def self.split(text)
    lines = text.to_s.lines.reject { |line| table_of_contents_line?(line) }
    sections = []
    current = +""
    lines.each do |line|
      line = line.strip
      next if line.blank?
      if heading_line?(line) && current.present?
        sections << current
        current = line.dup
      else
        current = [current, line].reject(&:blank?).join(" ")
      end
    end
    sections << current if current.present?
    sections.flat_map { |section| split_section(section) }
  end

  def self.split_section(section)
    remaining = section.to_s.strip
    chunks = []
    while remaining.length > CHUNK_SIZE
      window = remaining[0, CHUNK_SIZE]
      sentence_end = window.rindex(/[.!?](?:\s|$)/)
      cut = sentence_end && sentence_end >= (CHUNK_SIZE * 0.65) ? sentence_end + 1 : window.rindex(" ")
      cut = CHUNK_SIZE unless cut && cut.positive?
      chunk = remaining[0...cut].strip
      chunks << chunk if chunk.present?
      rest = remaining[cut..].to_s.strip
      overlap = chunk.last(OVERLAP_SIZE)
      remaining = [overlap, rest].reject(&:blank?).join(" ")
    end
    chunks << remaining if remaining.present?
    chunks
  end

  def self.heading_line?(line)
    line.match?(/\A(?:modul|topik)\s+\d+\b/i) ||
      line.match?(/\A(?:\d+(?:\.\d+)*[.)]?|[A-H][.)])\s+\S/) ||
      line.match?(/\A[A-Z][A-Z0-9\s:—-]{4,}\z/)
  end

  def self.table_of_contents_line?(line)
    line.match?(/(?:\.{3,}|(?:\.\s*){4,}|…{2,}|·{3,})\s*\d{1,4}\s*\z/u) ||
      line.strip.match?(/\A(?:daftar isi|table of contents|contents|\d{1,4})\z/i)
  end

  private_class_method :with_busy_retry, :locked_database?, :split_section, :heading_line?, :table_of_contents_line?
end
