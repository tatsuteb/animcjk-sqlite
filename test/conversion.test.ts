// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { median, outline } from '../src/geometry.ts'
import { populate } from '../src/database.ts'

const curve = 'M0,900Q3,897 6,900Z'
const cubic = 'M0,0C2,2 4,2 6,0Z'
const sample = {character:'𠮷', strokes:[curve], medians:[[[0,900],[3,896]]]}

test('quadratic elevation and multiple subpaths', () => {
  assert.equal(outline(curve + curve),cubic + cubic)
  assert.equal(outline('M1,-2C2,3 4,5 6,7Z'),'M1,902C2,897 4,895 6,893Z')
})
test('direction, negative coordinates and length', () => {
  assert.deepEqual(median([[1,901],[4,897],[4,892]]),{path:'M1,-1L4,3L4,8',length:10})
})
test('invalid geometry fails closed', () => {
  for (const s of ['',curve.slice(0,-1),'M0,0Z','M0,0L1,1Z',curve+'!']) assert.throws(()=>outline(s))
  for (const m of [[],[[1,2],[1,2]],[[1],[2,3]]]) assert.throws(()=>median(m))
})
function withRows(rows: unknown[], check: (db:DatabaseSync)=>void) {
  const db = new DatabaseSync(':memory:')
  try {
    populate(db,[rows.map(r=>JSON.stringify(r)).join('\n'),'license','copying'])
    check(db)
  } finally { db.close() }
}
test('supplementary scalar and ideographic space', () => {
  withRows([sample,{character:'　',strokes:[],medians:[]}],db=>{
    assert.equal(db.prepare('SELECT outline FROM strokes WHERE codepoint=? AND stroke_no=1').get(0x20bb7)?.outline,cubic)
    assert.equal(db.prepare('SELECT stroke_count FROM glyphs WHERE codepoint=12288').get()?.stroke_count,0)
  })
})
test('duplicate, missing and unpaired strokes', () => {
  for (const rows of [[sample,sample],[{...sample,medians:[]}],[{...sample,strokes:[],medians:[]}]])
    assert.throws(()=>withRows(rows,()=>{}),/line/)
})
