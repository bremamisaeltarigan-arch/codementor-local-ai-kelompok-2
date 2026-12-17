# Membuat tabel pengguna, materi, prompt, dan log percakapan.
class CreateCoreTables < ActiveRecord::Migration[7.1]
  def change
    create_table :users do |t|
      t.string :name, null: false
      t.string :email, null: false
      t.string :password_digest, null: false
      t.string :role, null: false, default: "mahasiswa"
      t.timestamps
    end
    add_index :users, :email, unique: true

    create_table :learning_modules do |t|
      t.string :title, null: false
      t.string :category, null: false
      t.text :content, null: false
      t.timestamps
    end
    create_table :prompt_templates do |t|
      t.string :title, null: false
      t.text :summary, null: false
      t.text :prompt, null: false
      t.timestamps
    end
    create_table :chat_logs do |t|
      t.references :user, null: false, foreign_key: true
      t.text :message, null: false
      t.text :answer, null: false
      t.string :mode
      t.boolean :used_rag, default: false
      t.text :sources
      t.timestamps
    end
  end
end
