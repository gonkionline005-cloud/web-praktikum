import { useState } from 'react'
import { useBooks } from '../hooks/useBooks'
import { emptyBookFilters } from '../services/books'
import { getBookSummary } from '../services/summary'
import type { BookSummary } from '../services/summary'

type SummaryState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: BookSummary }

export function SummaryPage() {
  const { load } = useBooks(emptyBookFilters)
  const [summary, setSummary] = useState<SummaryState>({ status: 'idle' })

  async function calculate() {
    if (load.status !== 'success') return

    setSummary({ status: 'pending' })
    try {
      const data = await getBookSummary(load.data)
      setSummary({ status: 'success', data })
    } catch (error) {
      setSummary({
        status: 'error',
        message:
          error instanceof Error ? error.message : 'Не удалось рассчитать сводку.',
      })
    }
  }

  return (
    <section>
      <h1>Сводка по библиотеке</h1>

      {load.status === 'loading' && <p role="status">Загружаем книги…</p>}
      {load.status === 'error' && <p role="alert">{load.message}</p>}

      <button
        type="button"
        onClick={calculate}
        disabled={load.status !== 'success' || summary.status === 'pending'}
      >
        {summary.status === 'pending' ? 'Считаем…' : 'Рассчитать'}
      </button>

      {summary.status === 'idle' && <p>Сводка ещё не рассчитывалась.</p>}
      {summary.status === 'pending' && <p role="status">Считаем…</p>}
      {summary.status === 'error' && <p role="alert">{summary.message}</p>}
      {summary.status === 'success' && (
        <dl>
          <dt>Всего книг</dt>
          <dd>{summary.data.total}</dd>
          <dt>Прочитано</dt>
          <dd>{summary.data.read}</dd>
          <dt>Средняя оценка</dt>
          <dd>{summary.data.averageRating ?? 'нет оценок'}</dd>
        </dl>
      )}
    </section>
  )
}