Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      get "/health", to: "health#show"
      post "/auth/register", to: "auth#register"
      post "/auth/login", to: "auth#login"
      get "/auth/me", to: "auth#me"
      get "/modules/:id/download", to: "learning_modules#download", as: :download_module
      resources :modules, controller: "learning_modules"
      resources :prompts, controller: "prompt_templates"
      post "/chat", to: "chats#create"
      get "/chat/status", to: "chats#status"
    end
  end
end
