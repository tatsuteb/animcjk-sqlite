// SPDX-License-Identifier: MIT
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, mkdtempSync, renameSync, rmSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { inputs, sha } from './source.ts'
import { populate, target } from './database.ts'
import { verify } from './validation.ts'

const source = inputs()
mkdirSync('dist',{recursive:true})
const temp = mkdtempSync('dist/.build-')
try {
  const path = temp + '/new.sqlite3'
  const db = new DatabaseSync(path)
  try {
    populate(db,source)
    verify(db,source)
  } finally {
    db.close()
  }
  for (const name of ['ARPHICPL.TXT','COPYING.txt'])
    copyFileSync('licenses/'+name,'dist/'+name)
  renameSync(path,target)
  writeFileSync('dist/SHA256SUMS',sha(readFileSync(target))+'  animcjk.sqlite3\n')
} finally {
  rmSync(temp,{recursive:true})
}
