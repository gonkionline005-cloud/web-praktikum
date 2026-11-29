import { Navigate, Route, Routes } from 'react-router'
import type { BookDraft } from './types/book'
import * as booksApi from './services/books'
import { ApiError } from './services/api'
import { useAuth } from './hooks/useAuth'
import { AppLayout } from './app/AppLayout'
import { RequireAuth } from './components/RequireAuth'
import { AuthPage } from './pages/AuthPage'
import { BooksPage } from './pages/BooksPage'
import { BookDetailsPage } from './pages/BookDetailsPage'
import { NewBookPage } from './pages/NewBookPage'
import { EditBookPage } from './pages/EditBookPage'
import { SummaryPage } from './pages/SummaryPage'
import { NotFoundPage } from './pages/NotFoundPage'
import './App.css'

export default function App() {
  const auth = useAuth()
  const userId = auth.status === 'authenticated' ? auth.session.user.id : null
  const accessToken =
    auth.status === 'authenticated' ? auth.session.access_token : null

  async function createBook(draft: BookDraft): Promise<string> {
    if (!accessToken) throw new ApiError(401)
    const created = await booksApi.createBook(draft, accessToken)
    return created.id
  }

  async function updateBook(id: string, draft: BookDraft): Promise<void> {
    await booksApi.updateBook(id, draft)
  }

  async function deleteBook(id: string): Promise<void> {
    await booksApi.deleteBook(id)
  }

  return (
    <Routes>
      <Route element={<AppLayout auth={auth} />}>
        <Route index element={<Navigate to="/books" replace />} />
        <Route path="auth" element={<AuthPage auth={auth} />} />

        <Route element={<RequireAuth auth={auth} />}>
          <Route path="books" element={<BooksPage key={userId} />} />
          <Route
            path="summary"
            element={<SummaryPage key={userId} accessToken={accessToken} />}
          />
          <Route
            path="books/new"
            element={<NewBookPage onCreate={createBook} />}
          />
          <Route
            path="books/:id"
            element={<BookDetailsPage key={userId} onDelete={deleteBook} />}
          />
          <Route
            path="books/:id/edit"
            element={<EditBookPage key={userId} onUpdate={updateBook} />}
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}