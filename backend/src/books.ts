import type { SupabaseClient } from '@supabase/supabase-js'
import { loadAllPages } from './pagination.js'
import { mapSupabaseError } from './supabaseErrors.js'
import type { SummaryBook } from './summary.js'
import type { BookStatus, CreateBookInput } from './validation.js'

const bookColumns = `
  id, owner_id, genre_id, title, author,
  status, rating, note, created_at,
  genres(id, name)
`

type SummaryRow = { status: BookStatus; rating: number | null }

export async function insertBook(
  supabase: SupabaseClient,
  userId: string,
  input: CreateBookInput,
) {
  const { data, error } = await supabase
    .from('books')
    .insert({
      owner_id: userId,
      genre_id: input.genre,
      title: input.title,
      author: input.author,
      status: input.status,
      rating: input.rating > 0 ? input.rating : null,
      note: input.note,
    })
    .select(bookColumns)
    .single()

  if (error) throw mapSupabaseError(error)
  return data
}

export async function loadBooksForSummary(
  supabase: SupabaseClient,
  status: 'all' | BookStatus,
): Promise<SummaryBook[]> {
  const rows = await loadAllPages<SummaryRow>(async (from, to) => {
    let request = supabase.from('books').select('status, rating')
    if (status !== 'all') request = request.eq('status', status)

    const { data, error } = await request
      .order('id', { ascending: true })
      .range(from, to)
      .overrideTypes<SummaryRow[], { merge: false }>()

    if (error) throw mapSupabaseError(error)
    return data
  })

  return rows.map((row) => ({ status: row.status, rating: row.rating ?? 0 }))
}