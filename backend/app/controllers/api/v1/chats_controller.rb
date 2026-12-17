# Memvalidasi chat, retrieval materi, pemanggilan Ollama, dan log pesan.
module Api
  module V1
    class ChatsController < ApplicationController
      def status = render(json: OllamaService.status)

      def create
        message = params[:message].to_s.strip
        return render(json: { error: "Pertanyaan tidak boleh kosong." }, status: :unprocessable_entity) if message.blank?
        attachments = Array(params[:attachments])
        return render(json: { error: "Maksimal 5 lampiran per pesan." }, status: :unprocessable_entity) if attachments.size > 5
        return render(json: { error: "Ukuran total lampiran maksimal 8 MB." }, status: :unprocessable_entity) if attachments.sum { |item| item.to_json.bytesize } > 8.megabytes

        images = attachments.select { |item| item[:kind] == "image" }.map { |item| item[:data].to_s }
        text_files = attachments.select { |item| item[:kind] == "text" }.map { |item| "[Lampiran #{item[:name]}]\n#{item[:content].to_s.first(20_000)}" }
        query = [message, *text_files].join("\n\n")
        use_rag = ActiveModel::Type::Boolean.new.cast(params[:useRag]) != false
        rag = use_rag ? RagService.retrieve(query) : { sources: [], context: "", method: "disabled", matched: false }
        answer = if rag[:matched]
          OllamaService.chat(
            message: query,
            history: params[:history].to_a,
            mode: params[:mode].presence || "Pahami Konsep",
            code_snippet: params[:codeSnippet].to_s,
            context: rag[:context],
            preferred_language: "",
            images: images
          )
        else
          RagService::REFUSAL
        end
        ChatLog.create!(user: current_user, message: query, answer: answer, mode: params[:mode], used_rag: use_rag, sources: rag[:sources])
        render json: { answer: answer, sources: rag[:sources], ragMethod: rag[:method], usedRag: use_rag }
      rescue StandardError => error
        message = if error.message.include?("does not support multimodal")
          "Model chat saat ini tidak mendukung gambar. Jalankan `ollama pull llava:7b`, isi OLLAMA_VISION_MODEL=llava:7b di backend/.env, lalu restart backend Rails."
        else
          "Chat gagal: #{error.message.truncate(220)}"
        end
        render json: { error: message }, status: :service_unavailable
      end
    end
  end
end
