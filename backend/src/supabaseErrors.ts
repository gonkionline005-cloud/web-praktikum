import { HttpError } from './errors.js'

type SupabaseLikeError = { code?: string; message?: string }

export function mapSupabaseError(error: SupabaseLikeError): HttpError {
  switch (error.code) {
    case '23505':
      return new HttpError(409, 'CONFLICT', 'Такая запись уже существует')
    case '23503':
      return new HttpError(
        400,
        'VALIDATION_ERROR',
        'Связанная запись не найдена. Проверьте жанр',
      )
    case '23502':
    case '23514':
    case '22P02':
      return new HttpError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку')
  }

  if (error.code?.startsWith('PGRST3')) {
    return new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна')
  }

  console.error('Ошибка Supabase:', error.code, error.message)
  return new HttpError(500, 'INTERNAL_ERROR', 'Ошибка сервера')
}