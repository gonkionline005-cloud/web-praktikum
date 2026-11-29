import { createClient } from '@supabase/supabase-js'
import { config } from './config.js'

const authOptions = {
  autoRefreshToken: false,
  persistSession: false,
  detectSessionInUrl: false,
}

// Клиент только для проверки токена (getUser). Данные через него не читаем.
export const authClient = createClient(config.supabaseUrl, config.publishableKey, {
  auth: authOptions,
})

// Новый клиент на каждый запрос: он ходит в базу с токеном ЭТОГО пользователя.
export function createUserClient(token: string) {
  return createClient(config.supabaseUrl, config.publishableKey, {
    accessToken: async () => token,
  })
}