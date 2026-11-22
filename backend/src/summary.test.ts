import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBookSummary } from './summary.js'
import { parseSummaryBody } from './parser.js'
import { HttpError } from './errors.js'

test('empty list', () => {
  assert.deepEqual(calculateBookSummary([]), {
    total: 0,
    read: 0,
    averageRating: null,
  })
})

test('books without rating are excluded from the average', () => {
  const result = calculateBookSummary([
    { status: 'done', rating: 5 },
    { status: 'done', rating: 4 },
    { status: 'reading', rating: 0 },
    { status: 'want', rating: 0 },
  ])
  assert.deepEqual(result, { total: 4, read: 2, averageRating: 4.5 })
})

test('average is rounded to one decimal', () => {
  const result = calculateBookSummary([
    { status: 'done', rating: 5 },
    { status: 'done', rating: 4 },
    { status: 'done', rating: 4 },
  ])
  assert.equal(result.averageRating, 4.3)
})

test('wrong body is rejected with 400', () => {
  for (const body of [undefined, null, [], {}, { items: 'x' }, { items: [{ status: 'done', rating: 6 }] }, { items: [{ status: 'xxx', rating: 1 }] }]) {
    assert.throws(
      () => parseSummaryBody(body),
      (error: unknown) => error instanceof HttpError && error.status === 400,
    )
  }
})

test('correct body is accepted', () => {
  const items = [{ status: 'done' as const, rating: 5 }]
  assert.deepEqual(parseSummaryBody({ items }), items)
})