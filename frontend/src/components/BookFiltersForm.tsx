import { useState } from 'react'
import type { FormEvent } from 'react'
import { useGenres } from '../hooks/useGenres'
import { emptyBookFilters } from '../services/books'
import type { BookFilters } from '../services/books'

type BookFiltersFormProps = {
  value: BookFilters
  pending: boolean
  onApply: (filters: BookFilters) => void
}

export function BookFiltersForm({
  value,
  pending,
  onApply,
}: BookFiltersFormProps) {
  const [draft, setDraft] = useState<BookFilters>(value)
  const { load, retry } = useGenres()
  const genres = load.status === 'success' ? load.data : []

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply({ ...draft, query: draft.query.trim() })
  }

  function reset() {
    setDraft(emptyBookFilters)
    onApply(emptyBookFilters)
  }

  return (
    <form className="filter-form" onSubmit={submit} aria-busy={pending}>
      <label htmlFor="filter-query">Название:</label>
      <input
        id="filter-query"
        type="search"
        maxLength={100}
        value={draft.query}
        onChange={(e) => setDraft({ ...draft, query: e.target.value })}
      />

      <label htmlFor="filter-status">Статус:</label>
      <select
        id="filter-status"
        value={draft.status}
        onChange={(e) => {
          const status = e.target.value
          if (
            status === 'all' ||
            status === 'want' ||
            status === 'reading' ||
            status === 'done'
          ) {
            setDraft({ ...draft, status })
          }
        }}
      >
        <option value="all">Все</option>
        <option value="want">Хочу прочитать</option>
        <option value="reading">Читаю</option>
        <option value="done">Прочитано</option>
      </select>

      <label htmlFor="filter-genre">Жанр:</label>
      <select
        id="filter-genre"
        value={draft.genreId}
        disabled={load.status !== 'success'}
        onChange={(e) => setDraft({ ...draft, genreId: e.target.value })}
      >
        <option value="all">Все</option>
        {genres.map((genre) => (
          <option key={genre.id} value={genre.id}>
            {genre.name}
          </option>
        ))}
      </select>

      <button type="submit" disabled={pending}>Применить</button>
      <button type="button" disabled={pending} onClick={reset}>
        Сбросить
      </button>

      {load.status === 'loading' && <span role="status">Загружаем жанры…</span>}
      {load.status === 'error' && (
        <span>
          <span role="alert">{load.message}</span>{' '}
          <button type="button" onClick={retry}>Повторить</button>
        </span>
      )}
    </form>
  )
}