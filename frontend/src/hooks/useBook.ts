import { useEffect, useState } from 'react'
import type { Book } from '../types/book'
import { getBook } from '../services/books'

type BookLoad =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; book: Book | null }

export function useBook(id: string | undefined) {
  const [load, setLoad] = useState<BookLoad>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!id) {
      setLoad({ status: 'success', book: null })
      return
    }

    let active = true

    setLoad({ status: 'loading' })

    getBook(id)
      .then((book) => {
        if (active) setLoad({ status: 'success', book })
      })
      .catch((error: unknown) => {
        if (!active) return
        setLoad({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Не удалось загрузить книгу.',
        })
      })

    return () => {
      active = false
    }
  }, [id, attempt])

  function retry() {
    setAttempt((current) => current + 1)
  }

  return { load, retry }
}