import type { BookStatus } from '../types/book'
import { apiFetch } from './api'

export type BookSummary = {
  total: number
  read: number
  averageRating: number | null
}

export function getBookSummary(
  accessToken: string,
  status: 'all' | BookStatus,
): Promise<BookSummary> {
  return apiFetch<BookSummary>(`/api/summary?status=${status}`, accessToken)
}