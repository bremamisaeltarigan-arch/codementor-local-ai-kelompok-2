# Menyediakan autentikasi JWT dan helper respons bersama untuk API.
class ApplicationController < ActionController::API
  before_action :authenticate_user!, except: []

  private

  def authenticate_user!
    token = request.headers["Authorization"].to_s.delete_prefix("Bearer ")
    payload = JWT.decode(token, jwt_secret, true, algorithm: "HS256").first
    @current_user = User.find(payload.fetch("user_id"))
  rescue JWT::DecodeError, KeyError, ActiveRecord::RecordNotFound
    render json: { error: "Sesi tidak valid. Silakan login kembali." }, status: :unauthorized
  end

  def current_user = @current_user
  def jwt_secret = ENV.fetch("JWT_SECRET", "development-secret-change-me")

  def require_admin!
    render(json: { error: "Akses khusus admin." }, status: :forbidden) unless current_user&.role == "admin"
  end

  def issue_token(user)
    JWT.encode({ user_id: user.id, exp: 7.days.from_now.to_i }, jwt_secret, "HS256")
  end

  def user_json(user)
    { id: user.id, name: user.name, email: user.email, role: user.role }
  end

  def render_validation_errors(record)
    render json: { error: record.errors.full_messages.join(", ") }, status: :unprocessable_entity
  end
end
