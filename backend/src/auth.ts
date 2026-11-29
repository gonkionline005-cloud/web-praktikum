import type { NextFunction, Request, Response } from 'express'
import { HttpError } from './errors.js'
import { authClient } from './supabase.js'

export type AuthContext = { token: string; userId: string }

export async function requireUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const header = req.get('authorization')
  if (!header?.startsWith('Bearer ')) {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))
  }

  const token = header.slice('Bearer '.length).trim()
  if (!token) {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))
  }

  const { data, error } = await authClient.auth.getUser(token)
  if (error || !data.user) {
    console.warn('Токен не прошёл проверку:', error?.message ?? 'нет пользователя')
    return next(new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна'))
  }

  const context: AuthContext = { token, userId: data.user.id }
  res.locals.auth = context
  next()
}

export function getAuth(res: Response): AuthContext {
  const context: unknown = res.locals.auth
  if (
    typeof context === 'object' &&
    context !== null &&
    'token' in context &&
    typeof context.token === 'string' &&
    'userId' in context &&
    typeof context.userId === 'string'
  ) {
    return { token: context.token, userId: context.userId }
  }
  throw new HttpError(401, 'UNAUTHORIZED', 'Требуется вход')
}