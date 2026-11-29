import test from 'node:test'
import assert from 'node:assert/strict'
import { mapSupabaseError } from './supabaseErrors.js'

test('unique violation becomes 409', () => {
  assert.equal(mapSupabaseError({ code: '23505' }).status, 409)
})

test('foreign key and check violations become 400', () => {
  assert.equal(mapSupabaseError({ code: '23503' }).status, 400)
  assert.equal(mapSupabaseError({ code: '23514' }).status, 400)
})

test('expired or invalid jwt on the data side becomes 401', () => {
  assert.equal(mapSupabaseError({ code: 'PGRST303' }).status, 401)
})

test('unknown database error stays 500 and hides details', () => {
  const error = mapSupabaseError({ code: 'XX000', message: 'secret sql details' })
  assert.equal(error.status, 500)
  assert.equal(error.message, 'Ошибка сервера')
})