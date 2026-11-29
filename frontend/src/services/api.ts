const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

type ApiErrorBody = {
  code?: string
  message?: string
  fields?: Record<string, string>
}

function buildMessage(status: number, body?: ApiErrorBody): string {
  if (status === 401) return 'Сессия истекла. Войдите снова.'

  const base = body?.message ?? `Ошибка API: ${status}`
  const fields = body?.fields ? Object.values(body.fields) : []
  return fields.length > 0 ? `${base}: ${fields.join('; ')}` : base
}

export class ApiError extends Error {
  status: number

  constructor(status: number, body?: ApiErrorBody) {
    super(buildMessage(status, body))
    this.status = status
  }
}

export async function apiFetch<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new Error('Не задан VITE_API_BASE_URL. Добавьте его в .env.local.')
  }

  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        ...init.headers,
      },
    })
  } catch {
    throw new Error(
      'API недоступен. Проверьте, что backend запущен. Остальные операции с книгами работают как обычно.',
    )
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(response.status, payload?.error)
  }

  return payload.data as T
}