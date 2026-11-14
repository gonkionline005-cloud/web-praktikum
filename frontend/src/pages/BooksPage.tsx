import { useState } from 'react'
import { Link } from 'react-router'
import { BookCard } from '../components/BookCard'
import { BookFiltersForm } from '../components/BookFiltersForm'
import { useBooks } from '../hooks/useBooks'
import { emptyBookFilters } from '../services/books'
import type { BookFilters } from '../services/books'

export function BooksPage() {
  const [filters, setFilters] = useState<BookFilters>(emptyBookFilters)
  const { load, retry } = useBooks(filters)

  const hasFilters =
    filters.query !== '' ||
    filters.status !== 'all' ||
    filters.genreId !== 'all'

  function resetFilters() {
    setFilters(emptyBookFilters)
  }

  return (
    <section>
      <h1>Мои книги</h1>
      <Link to="/books/new">Добавить книгу</Link>

      <BookFiltersForm
        value={filters}
        pending={load.status === 'loading'}
        onApply={setFilters}
      />

      {load.status === 'loading' && <p role="status">Загружаем книги…</p>}

      {load.status === 'error' && (
        <div>
          <p role="alert">{load.message}</p>
          <button type="button" onClick={retry}>Повторить</button>
        </div>
      )}

      {load.status === 'success' && load.data.length === 0 && (
        hasFilters ? (
          <div>
            <p>По выбранным условиям книг не найдено.</p>
            <button type="button" onClick={resetFilters}>
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <p>
            Книг пока нет. <Link to="/books/new">Добавьте первую книгу.</Link>
          </p>
        )
      )}

      {load.status === 'success' && load.data.length > 0 && (
        <div className="book-list">
          {load.data.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </section>
  )
}