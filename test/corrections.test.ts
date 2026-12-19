// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { validateCorrections } from '../src/corrections.ts'

test('display rules cover valid strokes, including supplementary characters', () => {
  const json = readFileSync('corrections.json', 'utf8')
  const data = JSON.parse(json)
  const db = new DatabaseSync(':memory:')
  try {
    db.exec('CREATE TABLE glyphs(codepoint INTEGER PRIMARY KEY, stroke_count INTEGER)')
    const insert = db.prepare('INSERT INTO glyphs VALUES (?,?)')
    for (const key of Object.keys({...data.sourceOrders, ...data.distinctCounts, ...data.differences})) {
      const n = data.sourceOrders[key]?.length ?? data.distinctCounts[key]?.kaisho ?? Math.max(...data.differences[key])
      insert.run(key.codePointAt(0)!, n)
    }
    assert.deepEqual(data.sourceOrders.獲.slice(10,13), [13,11,12])
    assert.equal(data.sourceOrders['𧒑'].length, 19)
    assert.deepEqual(data.distinctCounts.倏, {standard:11, kaisho:10})
    assert.deepEqual(data.differences.篋, [6])
    validateCorrections(db, data.databaseSHA256, json)
    assert.throws(() => validateCorrections(db, 'wrong database', json))
    for (const mutate of [
      () => { data.sourceOrders.獲[10] = 11 },
      () => { data.distinctCounts.倏.kaisho = 11 },
      () => { data.differences.篋 = [0] }
    ]) {
      mutate()
      assert.throws(() => validateCorrections(db, data.databaseSHA256, JSON.stringify(data)))
      Object.assign(data, JSON.parse(json))
    }
  } finally { db.close() }
})
