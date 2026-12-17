# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.1].define(version: 2026_12_17_000003) do
  create_table "chat_logs", force: :cascade do |t|
    t.integer "user_id", null: false
    t.text "message", null: false
    t.text "answer", null: false
    t.string "mode"
    t.boolean "used_rag", default: false
    t.text "sources"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_chat_logs_on_user_id"
  end

  create_table "document_chunks", force: :cascade do |t|
    t.integer "learning_module_id", null: false
    t.integer "position", null: false
    t.text "content", null: false
    t.text "embedding", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "index_version", default: 0, null: false
    t.index ["learning_module_id", "position"], name: "index_document_chunks_on_learning_module_id_and_position", unique: true
    t.index ["learning_module_id"], name: "index_document_chunks_on_learning_module_id"
  end

  create_table "learning_modules", force: :cascade do |t|
    t.string "title", null: false
    t.string "category", null: false
    t.text "content", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "source_filename"
    t.string "source_content_type"
    t.binary "source_data"
    t.integer "rag_index_version", default: 0, null: false
  end

  create_table "prompt_templates", force: :cascade do |t|
    t.string "title", null: false
    t.text "summary", null: false
    t.text "prompt", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "users", force: :cascade do |t|
    t.string "name", null: false
    t.string "email", null: false
    t.string "password_digest", null: false
    t.string "role", default: "mahasiswa", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
  end

  add_foreign_key "chat_logs", "users"
  add_foreign_key "document_chunks", "learning_modules"
end
