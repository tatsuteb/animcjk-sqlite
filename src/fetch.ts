// SPDX-License-Identifier: MIT
import { mkdirSync, writeFileSync } from 'node:fs'
import { files, revision, sha } from './source.ts'

mkdirSync('data', {recursive:true})
const [path,remote,hash] = files[0]
const response = await fetch('https://raw.githubusercontent.com/parsimonhi/animCJK/' + revision + '/' + remote)
if (!response.ok) throw Error(response.statusText)
const bytes = Buffer.from(await response.arrayBuffer())
if (sha(bytes) !== hash) throw Error('Unexpected source SHA-256')
writeFileSync(path, bytes)
