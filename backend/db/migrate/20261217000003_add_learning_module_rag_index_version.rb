# Menandai materi yang sudah selesai diindeks agar batch parsial tidak dipakai.
class AddLearningModuleRagIndexVersion < ActiveRecord::Migration[7.1]
  def change
    add_column :learning_modules, :rag_index_version, :integer, null: false, default: 0
  end
end
