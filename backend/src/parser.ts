import { HttpError } from './errors.js'
import type { SummaryBook } from './summary.js'

function isSummaryBook(value: unknown): value is SummaryBook {
  if (typeof value !== 'object' || value === null) return false
  return (
    'status' in value &&
    (value.status === 'want' ||
      value.status === 'reading' ||
      value.status === 'done') &&
    'rating' in value &&
    typeof value.rating === 'number' &&
    Number.isInteger(value.rating) &&
    value.rating >= 0 &&
    value.rating <= 5
  )
}

export function parseSummaryBody(value: unknown): SummaryBook[] {
  if (!value || typeof value !== 'object') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
  }
  const items = 'items' in value ? value.items : undefined
  if (!Array.isArray(items) || items.length > 500) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'items должен быть массивом до 500 элементов'
    )
  }
  if (!items.every(isSummaryBook)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Проверьте поля элементов')
  }
  return items
}