import { HttpError } from './errors.js'

export type BookStatus = 'want' | 'reading' | 'done'

export type CreateBookInput = {
  genre: string
  title: string
  author: string
  status: BookStatus
  rating: number
  note: string
}

const allowedKeys = ['genre', 'title', 'author', 'status', 'rating', 'note']

export function isBookStatus(value: unknown): value is BookStatus {
  return value === 'want' || value === 'reading' || value === 'done'
}

function readField(source: object, key: string): unknown {
  return Object.hasOwn(source, key) ? Reflect.get(source, key) : undefined
}

export function parseCreateBook(value: unknown): CreateBookInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
  }

  const body: object = value
  const problems: [string, string][] = []

  for (const key of Object.keys(value)) {
    if (!allowedKeys.includes(key)) {
      problems.push([
        key,
        key === 'owner_id'
          ? 'Владелец определяется по токену, это поле не принимается'
          : 'Неизвестное поле',
      ])
    }
  }

  function text(key: string, label: string, min: number, max: number): string {
    const raw = readField(body, key)
    if (typeof raw !== 'string') {
      problems.push([key, `${label}: ожидается строка`])
      return ''
    }
    const trimmed = raw.trim()
    if (trimmed.length < min || trimmed.length > max) {
      problems.push([key, `${label}: от ${min} до ${max} символов`])
    }
    return trimmed
  }

  const title = text('title', 'Название', 3, 100)
  const author = text('author', 'Автор', 1, 200)
  const genre = text('genre', 'Жанр', 1, 100)
  const note = text('note', 'Заметка', 0, 2000)

  const status = readField(body, 'status')
  if (!isBookStatus(status)) {
    problems.push(['status', 'Допустимо: want, reading, done'])
  }

  const rating = readField(body, 'rating')
  if (
    typeof rating !== 'number' ||
    !Number.isInteger(rating) ||
    rating < 0 ||
    rating > 5
  ) {
    problems.push(['rating', 'Целое число от 0 до 5 (0 — без оценки)'])
  }

  if (problems.length > 0) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Проверьте поля формы',
      Object.fromEntries(problems),
    )
  }

  if (!isBookStatus(status) || typeof rating !== 'number') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Проверьте поля формы')
  }

  return { genre, title, author, status, rating, note }
}

export type SummaryQuery = { status: 'all' | BookStatus }

export function parseSummaryQuery(query: unknown): SummaryQuery {
  const raw =
    typeof query === 'object' && query !== null && 'status' in query
      ? query.status
      : undefined

  if (raw === undefined) return { status: 'all' }
  if (raw === 'all' || isBookStatus(raw)) return { status: raw }

  throw new HttpError(400, 'VALIDATION_ERROR', 'Неверные параметры запроса', {
    status: 'Допустимо: all, want, reading, done',
  })
}