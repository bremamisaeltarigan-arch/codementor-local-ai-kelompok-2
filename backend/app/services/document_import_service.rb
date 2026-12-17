# Memvalidasi file dan mengekstrak teks PDF, DOCX, TXT, atau Markdown.
require "base64"
require "cgi"
require "stringio"
require "pdf/reader"
require "zip"

class DocumentImportService
  MAX_FILE_BYTES = 100.megabytes
  ALLOWED_TYPES = {
    ".pdf" => "application/pdf", ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".txt" => "text/plain", ".md" => "text/markdown"
  }.freeze

  def self.call(upload)
    file = upload.respond_to?(:original_filename) ? uploaded_file_data(upload) : upload.to_h.symbolize_keys
    filename = File.basename(file.fetch(:name, "").to_s)
    extension = File.extname(filename).downcase
    raise "Format dokumen harus PDF, DOCX, TXT, atau MD." unless ALLOWED_TYPES.key?(extension)
    data = upload.respond_to?(:original_filename) ? file.fetch(:data) : Base64.strict_decode64(file.fetch(:data, "").to_s)
    raise "Ukuran dokumen maksimal 100 MB." if data.bytesize > MAX_FILE_BYTES
    text = extract(extension, data).to_s.encode("UTF-8", invalid: :replace, undef: :replace, replace: " ").gsub(/\u0000/, "").strip
    raise "Teks tidak ditemukan. Pastikan dokumen bukan hasil scan gambar." if text.blank?
    { filename: filename, content_type: ALLOWED_TYPES.fetch(extension), data: data, text: text }
  rescue ArgumentError
    raise "Data file tidak valid. Coba unggah kembali dokumen tersebut."
  end

  def self.uploaded_file_data(upload)
    { name: upload.original_filename, type: upload.content_type, data: upload.read }
  ensure
    upload.rewind if upload.respond_to?(:rewind)
  end
  private_class_method :uploaded_file_data

  def self.extract(extension, data)
    case extension
    when ".pdf"
      PDF::Reader.new(StringIO.new(data)).pages.map(&:text).join("\n\n")
    when ".docx"
      extract_docx(data)
    else
      data.dup.force_encoding("UTF-8").scrub
    end
  end
  private_class_method :extract

  def self.extract_docx(data)
    Zip::File.open_buffer(StringIO.new(data)) do |archive|
      document = archive.find_entry("word/document.xml")
      raise "Dokumen DOCX tidak memiliki isi yang dapat dibaca." unless document
      xml = document.get_input_stream.read
      CGI.unescapeHTML(xml.gsub(%r{</w:p>}, "\n").gsub(%r{<w:tab[^>]*/>}, "\t").gsub(/<[^>]+>/, " "))
    end
  end
  private_class_method :extract_docx
end
