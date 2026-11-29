export type Config = {
  supabaseUrl: string
  publishableKey: string
  frontendOrigin: string
  port: number
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const supabaseUrl = env.SUPABASE_URL
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY

  const missing = [
    ['SUPABASE_URL', supabaseUrl],
    ['SUPABASE_PUBLISHABLE_KEY', publishableKey],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name)

  if (!supabaseUrl || !publishableKey || missing.length > 0) {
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

  return {
    supabaseUrl,
    publishableKey,
    frontendOrigin: env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
    port: Number(env.PORT ?? 3000),
  }
}

export const config = loadConfig()