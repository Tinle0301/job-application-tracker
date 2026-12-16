/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  readonly VITE_ENABLE_AI?: string
  readonly VITE_ENABLE_EMAIL_SYNC?: string
  readonly VITE_EMAIL_SYNC_USERS?: string
  readonly VITE_ALLOW_DEMO?: string
}
