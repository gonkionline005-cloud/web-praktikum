import test from 'node:test'
import assert from 'node:assert/strict'
import { loadAllPages } from './pagination.js'

function fakeSource(total: number) {
  const calls: [number, number][] = []
  const fetchPage = async (from: number, to: number) => {
    calls.push([from, to])
    const rows: number[] = []
    for (let i = from; i <= to && i < total; i++) rows.push(i)
    return rows
  }
  return { calls, fetchPage }
}

test('pagination: reads all rows across several pages', async () => {
  const { calls, fetchPage } = fakeSource(1203)
  const rows = await loadAllPages(fetchPage, 500)
  assert.equal(rows.length, 1203)
  assert.deepEqual(calls, [[0, 499], [500, 999], [1000, 1499]])
})

test('pagination: exact multiple of page size needs one extra empty page', async () => {
  const { calls, fetchPage } = fakeSource(1000)
  const rows = await loadAllPages(fetchPage, 500)
  assert.equal(rows.length, 1000)
  assert.equal(calls.length, 3)
})

test('pagination: empty source', async () => {
  const { fetchPage } = fakeSource(0)
  assert.deepEqual(await loadAllPages(fetchPage, 500), [])
})