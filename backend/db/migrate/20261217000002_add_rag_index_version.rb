# Menandai versi chunk agar materi lama dibuat ulang dengan ukuran dan logika baru.
class AddRagIndexVersion < ActiveRecord::Migration[7.1]
  def change
    add_column :document_chunks, :index_version, :integer, null: false, default: 0
  end
end
