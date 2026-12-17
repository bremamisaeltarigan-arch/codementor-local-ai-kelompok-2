# Model kumpulan template prompt belajar.
class PromptTemplate < ApplicationRecord
  validates :title, :summary, :prompt, presence: true
end
