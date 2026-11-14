export type BookStatus = 'want' | 'reading' | 'done'

export type Book = {
  id: string
  title: string
  author: string
  genre: string
  genreName: string
  status: BookStatus
  rating: number
  note: string
}

export type BookDraft = Omit<Book, 'id' | 'genreName'>