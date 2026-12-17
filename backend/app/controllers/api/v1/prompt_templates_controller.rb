# Menyediakan daftar prompt dan CRUD khusus administrator.
module Api
  module V1
    class PromptTemplatesController < ApplicationController
      before_action :require_admin!, only: %i[create update destroy]

      def index = render(json: PromptTemplate.order(:id))
      def show = render(json: PromptTemplate.find(params[:id]))

      def create
        record = PromptTemplate.new(prompt_params)
        return render_validation_errors(record) unless record.save
        render json: record, status: :created
      end

      def update
        record = PromptTemplate.find(params[:id])
        return render_validation_errors(record) unless record.update(prompt_params)
        render json: record
      end

      def destroy
        PromptTemplate.find(params[:id]).destroy!
        head :no_content
      end

      private

      def prompt_params = params.permit(:title, :summary, :prompt)
    end
  end
end
