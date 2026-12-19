// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, renameSync,
  rmSync, utimesSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { sha } from './source.ts'

const archive = 'animcjk-ja-v1.0.0.zip'
const files = ['animcjk.sqlite3', 'ARPHICPL.TXT', 'COPYING.txt',
  'corrections.json', 'README.md', 'README.en.md', 'CHANGELOG.md']
const entries = [...files, 'SHA256SUMS']
const work = mkdtempSync('dist/.package-')
const stage = resolve(work, 'stage')
const zip = resolve(work, archive)
const extracted = resolve(work, 'extracted')
const env = {PATH: process.env.PATH, TZ: 'UTC', COPYFILE_DISABLE: '1'}
try {
  mkdirSync(stage)
  const sums = files.map(name => {
    const from = ['animcjk.sqlite3', 'ARPHICPL.TXT', 'COPYING.txt'].includes(name)
      ? 'dist/' + name : name
    copyFileSync(from, resolve(stage, name))
    return sha(readFileSync(from)) + '  ' + name + '\n'
  }).join('')
  writeFileSync(resolve(stage, 'SHA256SUMS'), sums)
  const date = new Date('2026-12-19T00:00:00Z')
  for (const name of entries) {
    const path = resolve(stage, name)
    chmodSync(path, 0o644)
    utimesSync(path, date, date)
  }
  execFileSync('zip', ['-q', '-X', '-9', zip, ...entries], {cwd: stage, env})
  const names = execFileSync('unzip', ['-Z1', zip], {encoding:'utf8', env})
  assert.deepEqual(names.trimEnd().split('\n'), entries)
  execFileSync('unzip', ['-q', zip, '-d', extracted], {env})
  for (const name of entries) {
    assert.equal(sha(readFileSync(resolve(extracted,name))), sha(readFileSync(resolve(stage,name))), name)
  }
  const checksum = sha(readFileSync(zip)) + '  ' + archive + '\n'
  writeFileSync(zip + '.sha256', checksum)
  renameSync(zip, 'dist/' + archive)
  renameSync(zip + '.sha256', 'dist/' + archive + '.sha256')
  console.log('Verified archive:', checksum)
} finally {
  rmSync(work, {recursive:true})
}
