# Menyimpan file sumber materi dan vektor embedding potongan dokumen.
class AddDocumentIndex < ActiveRecord::Migration[7.1]
  def change
    add_column :learning_modules, :source_filename, :string
    add_column :learning_modules, :source_content_type, :string
    add_column :learning_modules, :source_data, :binary

    create_table :document_chunks do |t|
      t.references :learning_module, null: false, foreign_key: true
      t.integer :position, null: false
      t.text :content, null: false
      t.text :embedding, null: false
      t.timestamps
    end
    add_index :document_chunks, %i[learning_module_id position], unique: true
  end
end
