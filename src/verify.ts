// SPDX-License-Identifier: MIT
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { inputs, sha } from './source.ts'
import { target } from './database.ts'
import { validateCorrections } from './corrections.ts'
import { verify } from './validation.ts'

const source = inputs()
assert.equal(readFileSync('dist/SHA256SUMS','utf8'),sha(readFileSync(target))+'  animcjk.sqlite3\n')
assert.equal(readFileSync('dist/ARPHICPL.TXT','utf8'),source[1])
assert.equal(readFileSync('dist/COPYING.txt','utf8'),source[2])
const db = new DatabaseSync(target,{readOnly:true})
try {
  verify(db,source)
  validateCorrections(db, sha(readFileSync(target)), readFileSync('corrections.json','utf8'))
} finally {
  db.close()
}
