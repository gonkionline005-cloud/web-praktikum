import { useState } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../services/api'
import { getBookSummary } from '../services/summary'
import type { BookSummary } from '../services/summary'
import type { BookStatus } from '../types/book'

type SummaryPageProps = {
  accessToken: string | null
}

type SummaryState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'error'; message: string; sessionExpired: boolean }
  | { status: 'success'; data: BookSummary }

export function SummaryPage({ accessToken }: SummaryPageProps) {
  const [filter, setFilter] = useState<'all' | BookStatus>('all')
  const [summary, setSummary] = useState<SummaryState>({ status: 'idle' })

  async function calculate() {
    if (!accessToken) {
      setSummary({
        status: 'error',
        message: 'Сессия истекла. Войдите снова.',
        sessionExpired: true,
      })
      return
    }

    setSummary({ status: 'pending' })
    try {
      const data = await getBookSummary(accessToken, filter)
      setSummary({ status: 'success', data })
    } catch (error) {
      setSummary({
        status: 'error',
        message:
          error instanceof Error ? error.message : 'Не удалось рассчитать сводку.',
        sessionExpired: error instanceof ApiError && error.status === 401,
      })
    }
  }

  return (
    <section>
      <h1>Сводка по библиотеке</h1>

      <div className="summary-controls">
        <label htmlFor="summary-status">Какие книги учитывать:</label>
        <select
          id="summary-status"
          value={filter}
          onChange={(e) => {
            const value = e.target.value
            if (
              value === 'all' ||
              value === 'want' ||
              value === 'reading' ||
              value === 'done'
            ) {
              setFilter(value)
              setSummary({ status: 'idle' })
            }
          }}
        >
          <option value="all">Все</option>
          <option value="want">Хочу прочитать</option>
          <option value="reading">Читаю</option>
          <option value="done">Прочитано</option>
        </select>

        <button
          type="button"
          onClick={calculate}
          disabled={summary.status === 'pending'}
        >
          {summary.status === 'pending' ? 'Считаем…' : 'Рассчитать'}
        </button>
      </div>

      {summary.status === 'idle' && <p>Сводка ещё не рассчитывалась.</p>}
      {summary.status === 'pending' && <p role="status">Считаем…</p>}
      {summary.status === 'error' && (
        <div>
          <p role="alert">{summary.message}</p>
          {summary.sessionExpired && <Link to="/auth">Войти снова</Link>}
        </div>
      )}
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