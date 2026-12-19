// SPDX-License-Identifier: MIT
import { DatabaseSync } from 'node:sqlite'
import { files, revision } from './source.ts'
import { median, outline } from './geometry.ts'

export const target = 'dist/animcjk.sqlite3'
export const notice = '2026-12-17: Converted graphicsJa.txt to SQLite, reflected y around 450, converted quadratic paths to cubic, and computed median lengths. Distributed under the Arphic Public License.'

export function populate(db: DatabaseSync, [data, license, copying]: string[]) {
  db.exec(`
    PRAGMA user_version=1;
    PRAGMA foreign_keys=ON;
    BEGIN;
    CREATE TABLE attribution (
      notice TEXT NOT NULL, source_url TEXT NOT NULL, source_sha256 TEXT NOT NULL,
      license TEXT NOT NULL, copying TEXT NOT NULL
    ) STRICT;
    CREATE TABLE glyphs (
      codepoint INTEGER PRIMARY KEY, literal TEXT UNIQUE NOT NULL,
      stroke_count INTEGER NOT NULL CHECK((codepoint=12288 AND stroke_count=0) OR (codepoint<>12288 AND stroke_count>0))
    ) STRICT;
    CREATE TABLE strokes (
      codepoint INTEGER REFERENCES glyphs NOT NULL,
      stroke_no INTEGER NOT NULL CHECK(stroke_no>=1),
      outline TEXT NOT NULL, median TEXT NOT NULL, length REAL NOT NULL CHECK(length>0),
      PRIMARY KEY(codepoint,stroke_no)
    ) STRICT, WITHOUT ROWID;
  `)
  db.prepare('INSERT INTO attribution VALUES(?,?,?,?,?)').run(notice,
    'https://github.com/parsimonhi/animCJK/blob/' + revision + '/graphicsJa.txt',
    files[0][2], license, copying)
  const glyph = db.prepare('INSERT INTO glyphs VALUES(?,?,?)')
  const stroke = db.prepare('INSERT INTO strokes VALUES(?,?,?,?,?)')
  for (const [line, row] of data.trimEnd().split('\n').entries()) {
    try {
      const {character, strokes, medians} = JSON.parse(row)
      if (typeof character !== 'string' || [...character].length !== 1 ||
          !Array.isArray(strokes) || !Array.isArray(medians) ||
          strokes.length !== medians.length) throw Error('Invalid glyph')
      const cp = character.codePointAt(0)!
      if (cp >= 0xd800 && cp <= 0xdfff) throw Error('Invalid scalar')
      glyph.run(cp, character, strokes.length)
      strokes.forEach((s,i) => {
        const center = median(medians[i])
        stroke.run(cp, i+1, outline(s), center.path, center.length)
      })
    } catch (cause) {
      throw Error('graphicsJa.txt line ' + (line+1), {cause})
    }
  }
  db.exec('COMMIT')
}
