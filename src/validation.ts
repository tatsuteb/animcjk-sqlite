// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import type { DatabaseSync } from 'node:sqlite'
import { notice } from './database.ts'
import { files, revision } from './source.ts'
import { median, outline } from './geometry.ts'

export function verify(db: DatabaseSync, [data,license,copying]: string[]) {
  assert.equal(db.prepare('PRAGMA integrity_check').get()?.integrity_check, 'ok')
  assert.equal(db.prepare('PRAGMA foreign_key_check').get(), undefined)
  assert.equal(db.prepare('PRAGMA user_version').get()?.user_version, 1)
  const meta = db.prepare('SELECT * FROM attribution').get()!
  assert.equal(meta.notice,notice)
  assert.equal(meta.source_sha256,files[0][2])
  assert.ok(String(meta.source_url).includes(revision))
  assert.equal(meta.license,license)
  assert.equal(meta.copying,copying)
  const space = db.prepare('SELECT literal FROM glyphs WHERE stroke_count=0').all()
  assert.deepEqual(space.map(row=>row.literal),['\u3000'])
  const get = db.prepare('SELECT * FROM glyphs JOIN strokes USING(codepoint) WHERE codepoint=? ORDER BY stroke_no')
  let count = 0
  const lines = data.trimEnd().split('\n')
  for (const line of lines) {
    const {character, strokes, medians} = JSON.parse(line)
    const rows = get.all(character.codePointAt(0))
    assert.equal(rows.length,strokes.length)
    rows.forEach((r,i) => {
      assert.equal(r.literal,character)
      assert.equal(r.stroke_count,rows.length)
      assert.equal(r.stroke_no,i+1)
      assert.equal(r.outline,outline(strokes[i]))
      const center = median(medians[i])
      assert.equal(r.median,center.path)
      assert.ok(Math.abs(Number(r.length)-center.length)<1e-8)
      count++
    })
  }
  assert.equal(lines.length,7368)
  assert.equal(count,87562)
  assert.equal(db.prepare('SELECT count(*) n FROM glyphs').get()?.n,lines.length)
  assert.equal(db.prepare('SELECT count(*) n FROM strokes').get()?.n,count)
  console.log('Verified',lines.length,'entries (7367 drawable, 1 space) and',count,'strokes')
}
