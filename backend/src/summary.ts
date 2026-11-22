export type SummaryBook = {
  status: 'want' | 'reading' | 'done'
  rating: number
}

export type BookSummary = {
  total: number
  read: number
  averageRating: number | null
}

export function calculateBookSummary(items: SummaryBook[]): BookSummary {
  const rated = items.filter((item) => item.rating > 0)
  const ratingSum = rated.reduce((sum, item) => sum + item.rating, 0)

  return {
    total: items.length,
    read: items.filter((item) => item.status === 'done').length,
    averageRating:
      rated.length === 0
        ? null
        : Math.round((ratingSum / rated.length) * 10) / 10,
  }
}