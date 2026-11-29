import test from 'node:test'
import assert from 'node:assert/strict'
import { HttpError } from './errors.js'
import { parseCreateBook, parseSummaryQuery } from './validation.js'

const valid = {
  title: '  Мастер и Маргарита ',
  author: 'Булгаков',
  genre: 'novel',
  status: 'done',
  rating: 5,
  note: '',
}

function status400(error: unknown): boolean {
  return error instanceof HttpError && error.status === 400
}

test('create: valid body is normalized', () => {
  assert.deepEqual(parseCreateBook(valid), {
    ...valid,
    title: 'Мастер и Маргарита',
  })
})

test('create: owner_id is rejected with a field error', () => {
  assert.throws(
    () => parseCreateBook({ ...valid, owner_id: 'other-user' }),
    (error: unknown) =>
      status400(error) &&
      error instanceof HttpError &&
      error.fields?.owner_id !== undefined,
  )
})

test('create: wrong bodies and fields are rejected with 400', () => {
  const bad = [
    undefined,
    null,
    [],
    'text',
    {},
    { ...valid, title: 'ab' },
    { ...valid, title: 'x'.repeat(101) },
    { ...valid, author: '   ' },
    { ...valid, genre: '' },
    { ...valid, status: 'finished' },
    { ...valid, rating: 6 },
    { ...valid, rating: -1 },
    { ...valid, rating: 2.5 },
    { ...valid, rating: '5' },
    { ...valid, note: 123 },
  ]
  for (const body of bad) {
    assert.throws(() => parseCreateBook(body), status400)
  }
})

test('create: rating 0 (no rating) is allowed', () => {
  assert.equal(parseCreateBook({ ...valid, rating: 0 }).rating, 0)
})

test('summary query: default and allowed values', () => {
  assert.deepEqual(parseSummaryQuery({}), { status: 'all' })
  assert.deepEqual(parseSummaryQuery({ status: 'done' }), { status: 'done' })
  assert.deepEqual(parseSummaryQuery({ status: 'all' }), { status: 'all' })
})

test('summary query: wrong values are rejected with 400', () => {
  for (const query of [{ status: 'xxx' }, { status: ['done', 'want'] }, { status: '' }]) {
    assert.throws(() => parseSummaryQuery(query), status400)
  }
})