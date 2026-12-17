# Mengaktifkan mode WAL untuk database SQLite aplikasi.
Rails.application.config.after_initialize do
  connection = ActiveRecord::Base.connection
  connection.execute("PRAGMA journal_mode = WAL") if connection.adapter_name == "SQLite"
end
