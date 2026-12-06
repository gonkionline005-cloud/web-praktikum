export type Config = {
  supabaseUrl: string
  publishableKey: string
  frontendOrigin: string
  port: number
  host: string
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const supabaseUrl = env.SUPABASE_URL
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY
  const frontendOrigin = env.FRONTEND_ORIGIN

  const missing = [
    ['SUPABASE_URL', supabaseUrl],
    ['SUPABASE_PUBLISHABLE_KEY', publishableKey],
    ['FRONTEND_ORIGIN', frontendOrigin],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name)

  if (!supabaseUrl || !publishableKey || !frontendOrigin || missing.length > 0) {
    throw new Error(
      `Не заданы переменные окружения: ${missing.join(', ')}. ` +
        'Создайте backend/.env по образцу backend/.env.example.',
    )
  }

  if (publishableKey.startsWith('sb_secret_')) {
    throw new Error(
      'В SUPABASE_PUBLISHABLE_KEY указан secret key. Нужен publishable key.',
    )
  }

  if (new URL(frontendOrigin).origin !== frontendOrigin) {
    throw new Error(
      'FRONTEND_ORIGIN должен быть точным адресом сайта без пути и без / в конце, ' +
        'например https://example.onrender.com',
    )
  }

  const port = Number(env.PORT ?? '3000')
  if (!Number.isInteger(port) || port < 1) {
    throw new Error('PORT must be a positive integer')
  }

  return {
    supabaseUrl,
    publishableKey,
    frontendOrigin,
    port,
    host: env.HOST ?? '0.0.0.0',
  }
}

export const config = loadConfig()