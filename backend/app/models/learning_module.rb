# Model materi pemrograman yang dipakai pencarian RAG.
class LearningModule < ApplicationRecord
  has_many :document_chunks, dependent: :delete_all
  validates :title, :category, :content, presence: true
end
