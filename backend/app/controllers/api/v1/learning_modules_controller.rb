# Menyediakan materi, unggah dokumen, unduh sumber, dan CRUD admin.
module Api
  module V1
    class LearningModulesController < ApplicationController
      before_action :require_admin!, only: %i[create update destroy]

      def index = render(json: LearningModule.order(:id).map { |record| module_json(record) })
      def show = render(json: module_json(LearningModule.find(params[:id])))

      def create
        record = LearningModule.new
        result = persist(record)
        render json: module_json(record).merge("indexed_chunks" => result), status: :created
      rescue ActiveRecord::RecordInvalid => error
        render_validation_errors(error.record)
      rescue StandardError => error
        render json: { error: "Gagal memproses dokumen: #{error.message.truncate(220)}" }, status: :unprocessable_entity
      end

      def update
        record = LearningModule.find(params[:id])
        result = persist(record)
        render json: module_json(record).merge("indexed_chunks" => result)
      rescue ActiveRecord::RecordInvalid => error
        render_validation_errors(error.record)
      rescue StandardError => error
        render json: { error: "Gagal memproses dokumen: #{error.message.truncate(220)}" }, status: :unprocessable_entity
      end

      def destroy
        LearningModule.find(params[:id]).destroy!
        head :no_content
      end

      def download
        record = LearningModule.find(params[:id])
        return render(json: { error: "File sumber tidak tersedia." }, status: :not_found) unless record.source_data.present?
        send_data record.source_data, filename: record.source_filename, type: record.source_content_type, disposition: "attachment"
      end

      private

      def persist(record)
        attributes = module_params
        upload = attributes.delete(:source_file)
        imported = DocumentImportService.call(upload) if upload.present?
        ActiveRecord::Base.transaction do
          if imported
            attributes[:content] = imported[:text]
            record.assign_attributes(source_filename: imported[:filename], source_content_type: imported[:content_type], source_data: imported[:data])
          end
          record.assign_attributes(attributes)
          record.save!
        end
        should_index = record.saved_change_to_content? || record.saved_change_to_title? ||
          record.saved_change_to_category? || record.rag_index_version.to_i != DocumentIndexService::INDEX_VERSION ||
          record.document_chunks.none?
        should_index ? DocumentIndexService.index!(record) : record.document_chunks.count
      end

      def module_params
        if params[:source_file].is_a?(ActionDispatch::Http::UploadedFile)
          params.permit(:title, :category, :content).to_h.deep_symbolize_keys.merge(source_file: params[:source_file])
        else
          params.permit(:title, :category, :content, source_file: %i[name type data]).to_h.deep_symbolize_keys
        end
      end

      def module_json(record)
        record.as_json(only: %i[id title category content source_filename source_content_type]).merge("indexed_chunks" => record.document_chunks.count)
      end
    end
  end
end
