import { Link, useNavigate, useParams } from 'react-router'
import { BookForm } from '../components/BookForm'
import { useBook } from '../hooks/useBook'
import type { BookDraft } from '../types/book'

type EditBookPageProps = {
  onUpdate: (id: string, draft: BookDraft) => Promise<void>
}

export function EditBookPage({ onUpdate }: EditBookPageProps) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { load, retry } = useBook(id)

  if (load.status === 'loading') {
    return <p role="status">Загружаем книгу…</p>
  }

  if (load.status === 'error') {
    return (
      <section>
        <p role="alert">{load.message}</p>
        <button type="button" onClick={retry}>Повторить</button>
      </section>
    )
  }

  const book = load.book

  if (!book) {
    return (
      <section>
        <h1>Книга не найдена</h1>
        <Link to="/books">К списку книг</Link>
      </section>
    )
  }

  const initialValues: BookDraft = {
    title: book.title,
    author: book.author,
    genre: book.genre,
    status: book.status,
    rating: book.rating,
    note: book.note,
  }

  return (
    <section>
      <h1>Редактирование книги</h1>
      <BookForm
        key={book.id}
        initialValues={initialValues}
        onSave={async (draft) => {
          await onUpdate(book.id, draft)
          navigate(`/books/${book.id}`)
        }}
        onCancel={() => navigate(`/books/${book.id}`)}
      />
    </section>
  )
}