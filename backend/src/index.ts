import express from 'express'
import cors from 'cors'
import { getAuth, requireUser } from './auth.js'
import { insertBook, loadBooksForSummary } from './books.js'
import { config } from './config.js'
import { HttpError } from './errors.js'
import { createUserClient } from './supabase.js'
import { calculateBookSummary } from './summary.js'
import { parseCreateBook, parseSummaryQuery } from './validation.js'

const app = express()

app.use(cors({
  origin: config.frontendOrigin,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.post('/api/books', requireUser, async (request, response) => {
  const input = parseCreateBook(request.body)
  const { token, userId } = getAuth(response)
  const supabase = createUserClient(token)

  const data = await insertBook(supabase, userId, input)
  response.status(201).json({ data })
})

app.get('/api/summary', requireUser, async (request, response) => {
  const { status } = parseSummaryQuery(request.query)
  const { token } = getAuth(response)
  const supabase = createUserClient(token)

  const items = await loadBooksForSummary(supabase, status)
  const data = calculateBookSummary(items)
  response.status(200).json({ data })
})

app.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
  })
})

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  if (error instanceof HttpError) {
    return response.status(error.status).json({
      error: { code: error.code, message: error.message, fields: error.fields },
    })
  }
  if (typeof error === 'object' && error !== null && 'type' in error) {
    if (error.type === 'entity.parse.failed') {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Некорректный JSON' },
      })
    }
    if (error.type === 'entity.too.large') {
      return response.status(413).json({
        error: { code: 'PAYLOAD_TOO_LARGE', message: 'Тело запроса слишком большое' },
      })
    }
  }
  console.error(error)
  return response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
  })
})

app.listen(config.port, config.host, () => {
  console.log(`API is listening on ${config.host}:${config.port}`)
})