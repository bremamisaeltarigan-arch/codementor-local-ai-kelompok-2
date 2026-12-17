require_relative "boot"
require "rails/all"

Bundler.require(*Rails.groups)

module CodeMentorBackend
  class Application < Rails::Application
    config.load_defaults 7.1
    config.api_only = true
    config.eager_load = false
    config.secret_key_base = ENV.fetch("SECRET_KEY_BASE", "local-dev-secret-change-this-value-please")
    config.middleware.insert_before 0, Rack::Cors do
      allow do
        origins ENV.fetch("FRONTEND_ORIGIN", "http://localhost:5173")
        resource "/api/*", headers: :any, methods: %i[get post put patch delete options], expose: ["Authorization"]
      end
    end
  end
end
