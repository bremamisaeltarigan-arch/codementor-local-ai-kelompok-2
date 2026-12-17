# Base model untuk semua tabel Active Record.
class ApplicationRecord < ActiveRecord::Base
  primary_abstract_class
end
