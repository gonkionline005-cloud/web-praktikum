import express from 'express'
import cors from 'cors'
import { HttpError } from './errors.js'
import { parseSummaryBody } from './parser.js'
import { calculateBookSummary } from './summary.js'

const app = express()
const port = Number(process.env.PORT ?? 3000)
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

app.use(cors({
  origin: frontendOrigin,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.post('/api/summary/:kind', (request, response) => {
  if (request.params.kind !== 'books') {
    throw new HttpError(404, 'NOT_FOUND', 'Вид сводки не найден')
  }

  const items = parseSummaryBody(request.body)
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
      error: { code: error.code, message: error.message },
    })
  }
  if (typeof error === 'object' && error !== null && 'type' in error) {
    if (error.type === 'entity.parse.failed') {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Некорректный JSON' },
      })
    }
    if (error.type === 'entity.too.large') {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Тело запроса слишком большое' },
      })
    }
  }
  console.error(error)
  return response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
  })
})

app.listen(port, () => console.log(`API: http://localhost:${port}`))