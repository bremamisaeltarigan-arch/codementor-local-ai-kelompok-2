# Model riwayat pesan dan sumber RAG untuk tiap pengguna.
class ChatLog < ApplicationRecord
  belongs_to :user
  serialize :sources, coder: JSON
end
