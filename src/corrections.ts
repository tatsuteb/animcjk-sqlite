// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import type { DatabaseSync } from 'node:sqlite'

export function validateCorrections(db: DatabaseSync, hash: string, json: string) {
  const data = JSON.parse(json)
  assert.equal(data.formatVersion, 1)
  assert.equal(data.databaseSHA256, hash)
  assert.equal(data.license, 'Arphic-1999')
  assert.match(data.notice, /^2026-12-18: .+/)
  const count = db.prepare('SELECT stroke_count FROM glyphs WHERE codepoint=?')
  function size(key: string) {
    assert.equal([...key].length, 1, key)
    const n = Number(count.get(key.codePointAt(0)!)?.stroke_count)
    assert.ok(n > 0, key)
    return n
  }
  const {sourceOrders, distinctCounts, differences} = data
  assert.equal(Object.keys(sourceOrders).length, 48)
  assert.equal(Object.keys(distinctCounts).length, 9)
  assert.equal(Object.keys(differences).length, 218)
  for (const key of Object.keys(sourceOrders)) {
    const order = sourceOrders[key]
    assert.ok(Array.isArray(order))
    const original = Array.from({length: size(key)}, (_, i) => i + 1)
    assert.deepEqual([...order].sort((a,b) => a-b), original, key)
    assert.notDeepEqual(order, original, key)
  }
  for (const key of Object.keys(distinctCounts)) {
    const {standard, kaisho} = distinctCounts[key]
    assert.equal(kaisho, size(key), key)
    assert.ok(Number.isInteger(standard) && standard > 0 && standard !== kaisho, key)
    assert.ok(!(key in sourceOrders || key in differences), key)
  }
  let total = 0
  for (const key of Object.keys(differences)) {
    const n = size(key)
    const accepted = differences[key]
    assert.ok(Array.isArray(accepted) && accepted.length > 0)
    let previous = 0
    for (const i of accepted) {
      assert.ok(Number.isInteger(i) && i > previous && i <= n, key)
      previous = i
      total++
    }
  }
  assert.equal(total, 273)
}
