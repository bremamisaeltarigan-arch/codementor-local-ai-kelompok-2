# Model akun, validasi identitas, dan hash kata sandi.
class User < ApplicationRecord
  has_secure_password

  validates :name, presence: true
  validates :email, presence: true, uniqueness: { case_sensitive: false }
  validates :password, length: { minimum: 6 }, allow_nil: true
  before_validation { self.email = email.to_s.strip.downcase }
end
