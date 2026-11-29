import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBookSummary } from './summary.js'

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