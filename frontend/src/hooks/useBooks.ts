import { useEffect, useState } from 'react'
import type { Book } from '../types/book'
import { getBooks } from '../services/books'
import type { BookFilters } from '../services/books'

type BooksLoad =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Book[] }

export function useBooks(filters: BookFilters) {
  const [load, setLoad] = useState<BooksLoad>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    setLoad({ status: 'loading' })

    getBooks(filters)
      .then((data) => {
        if (active) setLoad({ status: 'success', data })
      })
      .catch((error: unknown) => {
        if (!active) return
        setLoad({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Не удалось загрузить книги.',
        })
      })

    return () => {
      active = false
    }
  }, [filters, attempt])

  function retry() {
    setAttempt((current) => current + 1)
  }

  return { load, retry }
}