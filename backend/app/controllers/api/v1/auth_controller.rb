# Menangani registrasi, login, dan profil pengguna aktif.
module Api
  module V1
    class AuthController < ApplicationController
      skip_before_action :authenticate_user!, only: %i[register login]

      def register
        user = User.new(user_params.merge(role: "mahasiswa"))
        return render_validation_errors(user) unless user.save
        render json: { token: issue_token(user), user: user_json(user) }, status: :created
      end

      def login
        user = User.find_by(email: params[:email].to_s.downcase.strip)
        return render(json: { error: "Email atau kata sandi salah." }, status: :unauthorized) unless user&.authenticate(params[:password])
        render json: { token: issue_token(user), user: user_json(user) }
      end

      def me
        render json: { user: user_json(current_user) }
      end

      private

      def user_params = params.permit(:name, :email, :password)
    end
  end
end
