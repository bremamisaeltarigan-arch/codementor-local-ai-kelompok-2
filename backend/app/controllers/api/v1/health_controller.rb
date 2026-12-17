# Endpoint pemeriksaan hidup backend tanpa autentikasi.
module Api
  module V1
    class HealthController < ApplicationController
      skip_before_action :authenticate_user!

      def show
        render json: { ok: true, service: "CodeMentor Rails API" }
      end
    end
  end
end
