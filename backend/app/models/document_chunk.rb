# Menyimpan potongan materi beserta vektor embedding untuk pencarian RAG.
class DocumentChunk < ApplicationRecord
  belongs_to :learning_module
  validates :position, :content, :embedding, presence: true
end
