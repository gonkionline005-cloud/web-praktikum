import type { Book } from '../types/book'

export type BookSummary = {
  total: number
  read: number
  averageRating: number | null
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export async function getBookSummary(items: Book[]): Promise<BookSummary> {
  if (!apiBaseUrl) {
    throw new Error('Не задан VITE_API_BASE_URL. Добавьте его в .env.local.')
  }

  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}/api/summary/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map(({ status, rating }) => ({ status, rating })),
      }),
    })
  } catch {
    throw new Error(
      'API недоступен. Проверьте, что backend запущен. Книги в Supabase при этом работают как обычно.',
    )
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(payload?.error?.message ?? `Ошибка API: ${response.status}`)
  }

  return payload.data as BookSummary
}